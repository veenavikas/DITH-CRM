import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { dealSchema, paginationSchema } from '@/lib/validations'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized', code: 'UNAUTHORIZED' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const stage = searchParams.get('stage') ?? undefined
    const contactId = searchParams.get('contactId') ?? undefined
    const companyId = searchParams.get('companyId') ?? undefined

    const deals = await prisma.deal.findMany({
      where: {
        ...(stage ? { stage: stage as any } : {}),
        ...(contactId ? { contactId } : {}),
        ...(companyId ? { companyId } : {}),
      },
      include: {
        owner: { select: { id: true, name: true, email: true, image: true } },
        contact: { select: { id: true, firstName: true, lastName: true } },
        company: { select: { id: true, name: true, logo: true } },
      },
      orderBy: { updatedAt: 'desc' },
    })

    return NextResponse.json({ success: true, data: deals })
  } catch (err) {
    console.error('[API /deals GET]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized', code: 'UNAUTHORIZED' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const parsed = dealSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          code: 'VALIDATION_ERROR',
          details: parsed.error.flatten(),
        },
        { status: 400 }
      )
    }

    const deal = await prisma.deal.create({
      data: {
        ...parsed.data,
        ownerId: parsed.data.ownerId || session.user.id,
      },
      include: {
        owner: { select: { id: true, name: true, email: true, image: true } },
        contact: { select: { id: true, firstName: true, lastName: true } },
        company: { select: { id: true, name: true, logo: true } },
      },
    })

    return NextResponse.json({ success: true, data: deal }, { status: 201 })
  } catch (err) {
    console.error('[API /deals POST]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}
