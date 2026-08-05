import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { projectSchema } from '@/lib/validations'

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
    const status = searchParams.get('status') ?? ''
    const type = searchParams.get('type') ?? ''

    const where: any = {}
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ]
    }
    if (status) where.status = status
    if (type) where.type = type

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage,
        include: {
          owner: { select: { id: true, name: true, image: true } },
          company: { select: { id: true, name: true, logo: true } },
          milestones: true,
          activities: { orderBy: { createdAt: 'desc' }, take: 1 },
          _count: { select: { milestones: true, activities: true } },
        },
      }),
      prisma.project.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: projects,
      meta: {
        total,
        page,
        perPage,
        totalPages: Math.ceil(total / perPage),
      },
    })
  } catch (err) {
    console.error('[projects GET]', err)
    return NextResponse.json({ success: false, error: 'Failed to fetch projects' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const parsed = projectSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    const project = await prisma.project.create({
      data: {
        ...parsed.data,
        ownerId: parsed.data.ownerId ?? (session.user as any).id ?? null,
      },
      include: {
        owner: { select: { id: true, name: true, image: true } },
        company: { select: { id: true, name: true, logo: true } },
        _count: { select: { milestones: true, activities: true } },
      },
    })

    return NextResponse.json({ success: true, data: project }, { status: 201 })
  } catch (err) {
    console.error('[projects POST]', err)
    return NextResponse.json({ success: false, error: 'Failed to create project' }, { status: 500 })
  }
}
