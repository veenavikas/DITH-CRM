import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { contactSchema } from '@/lib/validations'
import { getValidOwnerId } from '@/lib/getValidOwnerId'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = Math.max(1, Number(searchParams.get('page') ?? 1))
    const perPage = Math.min(100, Math.max(1, Number(searchParams.get('perPage') ?? 25)))
    const search = searchParams.get('search') ?? ''
    const status = searchParams.get('filter[status]') ?? ''
    const sortBy = searchParams.get('sortBy') ?? 'createdAt'
    const sortOrder = (searchParams.get('sortOrder') ?? 'desc') as 'asc' | 'desc'

    const where: any = {}
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ]
    }
    if (status) {
      where.leadStatus = status
    }

    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * perPage,
        take: perPage,
        include: {
          owner: { select: { id: true, name: true, email: true, image: true } },
          company: { select: { id: true, name: true, logo: true } },
          _count: { select: { deals: true, activities: true } },
        },
      }),
      prisma.contact.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: contacts,
      meta: {
        total,
        page,
        perPage,
        totalPages: Math.ceil(total / perPage),
      },
    })
  } catch (err) {
    console.error('[contacts GET]', err)
    return NextResponse.json({ success: false, error: 'Failed to fetch contacts' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const parsed = contactSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    const ownerId = await getValidOwnerId(parsed.data.ownerId ?? (session.user as any).id)

    const contact = await prisma.contact.create({
      data: {
        ...parsed.data,
        ownerId,
      },
      include: {
        owner: { select: { id: true, name: true, email: true, image: true } },
        company: { select: { id: true, name: true, logo: true } },
        _count: { select: { deals: true, activities: true } },
      },
    })

    return NextResponse.json({ success: true, data: contact }, { status: 201 })
  } catch (err: any) {
    console.error('[contacts POST]', err)
    if (err.code === 'P2002') {
      return NextResponse.json({ success: false, error: 'A contact with this email already exists' }, { status: 409 })
    }
    return NextResponse.json({ success: false, error: 'Failed to create contact' }, { status: 500 })
  }
}
