import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { projectSchema } from '@/lib/validations'

interface Params {
  params: Promise<{ id: string }>
}

// ─── GET /api/projects/[id] ───────────────────────────────────────────────────
export async function GET(_request: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized', code: 'UNAUTHORIZED' },
        { status: 401 }
      )
    }

    const { id } = await params

    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, name: true, email: true, image: true } },
        company: { select: { id: true, name: true, logo: true } },
        milestones: {
          orderBy: { createdAt: 'asc' },
        },
        deals: {
          select: { id: true, title: true, value: true, currency: true, stage: true },
        },
        activities: {
          include: {
            owner: { select: { id: true, name: true, image: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    })

    if (!project) {
      return NextResponse.json(
        { success: false, error: 'Project not found', code: 'NOT_FOUND' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: project })
  } catch (err) {
    console.error('[API /projects/:id GET]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}

// ─── PATCH /api/projects/[id] ─────────────────────────────────────────────────
export async function PATCH(request: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized', code: 'UNAUTHORIZED' },
        { status: 401 }
      )
    }

    const { id } = await params
    const body = await request.json()
    const parsed = projectSchema.partial().safeParse(body)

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

    const project = await prisma.project.update({
      where: { id },
      data: parsed.data,
      include: {
        owner: { select: { id: true, name: true, image: true } },
        company: { select: { id: true, name: true, logo: true } },
      },
    })

    return NextResponse.json({ success: true, data: project })
  } catch (err) {
    console.error('[API /projects/:id PATCH]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}

// ─── DELETE /api/projects/[id] ────────────────────────────────────────────────
export async function DELETE(_request: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized', code: 'UNAUTHORIZED' },
        { status: 401 }
      )
    }

    const { id } = await params

    await prisma.project.delete({ where: { id } })

    return NextResponse.json({ success: true, data: null, message: 'Project deleted' })
  } catch (err) {
    console.error('[API /projects/:id DELETE]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}
