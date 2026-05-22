import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { companySchema } from '@/lib/validations'

interface Params {
  params: Promise<{ id: string }>
}

// ─── GET /api/companies/[id] ──────────────────────────────────────────────────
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

    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        contacts: true,
        deals: {
          orderBy: { createdAt: 'desc' },
          include: {
            owner: { select: { id: true, name: true, image: true } }
          }
        },
        projects: {
          orderBy: { createdAt: 'desc' },
          include: {
            owner: { select: { id: true, name: true, image: true } },
            milestones: true
          }
        },
        _count: {
          select: {
            contacts: true,
            deals: true,
            projects: true,
          }
        }
      },
    })

    if (!company) {
      return NextResponse.json(
        { success: false, error: 'Company not found', code: 'NOT_FOUND' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: company })
  } catch (err) {
    console.error('[API /companies/:id GET]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}

// ─── PATCH /api/companies/[id] ────────────────────────────────────────────────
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
    const parsed = companySchema.partial().safeParse(body)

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

    const company = await prisma.company.update({
      where: { id },
      data: parsed.data,
    })

    return NextResponse.json({ success: true, data: company })
  } catch (err) {
    console.error('[API /companies/:id PATCH]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}

// ─── DELETE /api/companies/[id] ───────────────────────────────────────────────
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

    // Check if company has relations that should prevent deletion or handle cascade
    // For now, let Prisma handle cascade if configured, or just delete.
    await prisma.company.delete({ where: { id } })

    return NextResponse.json({ success: true, data: null, message: 'Company deleted' })
  } catch (err) {
    console.error('[API /companies/:id DELETE]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}
