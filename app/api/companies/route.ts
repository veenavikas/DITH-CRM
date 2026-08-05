import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { companySchema } from '@/lib/validations'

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
        { name: { contains: search, mode: 'insensitive' } },
        { industry: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
      ]
    }

    const companies = await prisma.company.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { contacts: true, deals: true, projects: true } },
      },
    })

    return NextResponse.json({ success: true, data: companies })
  } catch (err) {
    console.error('[companies GET]', err)
    return NextResponse.json({ success: false, error: 'Failed to fetch companies' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const parsed = companySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    const company = await prisma.company.create({
      data: parsed.data,
      include: {
        _count: { select: { contacts: true, deals: true, projects: true } },
      },
    })

    return NextResponse.json({ success: true, data: company }, { status: 201 })
  } catch (err) {
    console.error('[companies POST]', err)
    return NextResponse.json({ success: false, error: 'Failed to create company' }, { status: 500 })
  }
}
