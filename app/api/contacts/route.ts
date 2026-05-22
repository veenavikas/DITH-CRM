import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { contactSchema, paginationSchema } from '@/lib/validations'

// ─── GET /api/contacts ────────────────────────────────────────────────────────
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
    const params = paginationSchema.parse({
      page: searchParams.get('page') ?? 1,
      perPage: searchParams.get('perPage') ?? 25,
      search: searchParams.get('search') ?? undefined,
      sortBy: searchParams.get('sortBy') ?? 'createdAt',
      sortOrder: searchParams.get('sortOrder') ?? 'desc',
    })

    const filterStatus = searchParams.get('filter[status]') ?? undefined
    const filterOwnerId = searchParams.get('filter[ownerId]') ?? undefined
    const filterCompanyId = searchParams.get('filter[companyId]') ?? undefined

    const where = {
      ...(params.search
        ? {
            OR: [
              { firstName: { contains: params.search, mode: 'insensitive' as const } },
              { lastName: { contains: params.search, mode: 'insensitive' as const } },
              { email: { contains: params.search, mode: 'insensitive' as const } },
              { phone: { contains: params.search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
      ...(filterStatus ? { leadStatus: filterStatus as never } : {}),
      ...(filterOwnerId ? { ownerId: filterOwnerId } : {}),
      ...(filterCompanyId ? { companyId: filterCompanyId } : {}),
    }

    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        include: {
          owner: { select: { id: true, name: true, email: true, image: true } },
          company: { select: { id: true, name: true, logo: true } },
          _count: { select: { deals: true, activities: true } },
        },
        orderBy: { [params.sortBy ?? 'createdAt']: params.sortOrder },
        skip: (params.page - 1) * params.perPage,
        take: params.perPage,
      }),
      prisma.contact.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: contacts,
      meta: {
        total,
        page: params.page,
        perPage: params.perPage,
        totalPages: Math.ceil(total / params.perPage),
      },
    })
  } catch (err) {
    console.error('[API /contacts GET]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}

// ─── POST /api/contacts ───────────────────────────────────────────────────────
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
    const parsed = contactSchema.safeParse(body)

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

    const { email, phone, ownerId, companyId, linkedIn, ...rest } = parsed.data

    const contact = await prisma.contact.create({
      data: {
        ...rest,
        email: email || null,
        phone: phone || null,
        linkedIn: linkedIn || null,
        ownerId: ownerId || session.user.id,
        companyId: companyId || null,
      },
      include: {
        owner: { select: { id: true, name: true, email: true, image: true } },
        company: { select: { id: true, name: true, logo: true } },
      },
    })

    return NextResponse.json({ success: true, data: contact }, { status: 201 })
  } catch (err) {
    console.error('[API /contacts POST]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}
