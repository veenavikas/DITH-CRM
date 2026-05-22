import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { companySchema } from '@/lib/validations'

// ─── GET /api/companies ───────────────────────────────────────────────────────
export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized', code: 'UNAUTHORIZED' },
        { status: 401 }
      )
    }

    const companies = await prisma.company.findMany({
      include: {
        _count: {
          select: {
            contacts: true,
            deals: true,
            projects: true,
          }
        }
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json({ success: true, data: companies })
  } catch (err) {
    console.error('[API /companies GET]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}

// ─── POST /api/companies ──────────────────────────────────────────────────────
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
    const parsed = companySchema.safeParse(body)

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

    const company = await prisma.company.create({
      data: parsed.data,
    })

    return NextResponse.json({ success: true, data: company }, { status: 201 })
  } catch (err) {
    console.error('[API /companies POST]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}
