import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { projectSchema, paginationSchema } from '@/lib/validations'

// ─── GET /api/projects ────────────────────────────────────────────────────────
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
    const page = parseInt(searchParams.get('page') || '1')
    const perPage = parseInt(searchParams.get('perPage') || '25')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') as any

    const where: any = {}
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ]
    }
    if (status) {
      where.status = status
    }

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip: (page - 1) * perPage,
        take: perPage,
        include: {
          owner: { select: { id: true, name: true, image: true } },
          company: { select: { id: true, name: true, logo: true } },
          _count: { select: { milestones: true, activities: true } },
        },
        orderBy: { updatedAt: 'desc' },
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
    console.error('[API /projects GET]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}

// ─── POST /api/projects ───────────────────────────────────────────────────────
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
    const parsed = projectSchema.safeParse(body)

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

    const project = await prisma.project.create({
      data: {
        ...parsed.data,
        ownerId: parsed.data.ownerId || session.user.id,
      },
      include: {
        owner: { select: { id: true, name: true, image: true } },
        company: { select: { id: true, name: true, logo: true } },
      },
    })

    return NextResponse.json({ success: true, data: project }, { status: 201 })
  } catch (err) {
    console.error('[API /projects POST]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}
