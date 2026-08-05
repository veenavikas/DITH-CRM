import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { dealSchema } from '@/lib/validations'
import { getValidOwnerId } from '@/lib/getValidOwnerId'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') ?? ''

    const where: any = {}
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { company: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }

    const deals = await prisma.deal.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        contact: { select: { id: true, firstName: true, lastName: true, email: true } },
        company: { select: { id: true, name: true } },
        owner: { select: { id: true, name: true, image: true } },
      },
    })

    return NextResponse.json({ success: true, data: deals })
  } catch (err) {
    console.error('[deals GET]', err)
    return NextResponse.json({ success: false, error: 'Failed to fetch deals' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const parsed = dealSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    const ownerId = await getValidOwnerId(parsed.data.ownerId ?? (session.user as any).id)

    const deal = await prisma.deal.create({
      data: {
        ...parsed.data,
        ownerId,
      },
      include: {
        contact: { select: { id: true, firstName: true, lastName: true } },
        company: { select: { id: true, name: true } },
        owner: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json({ success: true, data: deal }, { status: 201 })
  } catch (err) {
    console.error('[deals POST]', err)
    return NextResponse.json({ success: false, error: 'Failed to create deal' }, { status: 500 })
  }
}
