import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { dealSchema } from '@/lib/validations'
import { logActivity } from '@/lib/activities'

interface Params {
  params: Promise<{ id: string }>
}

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
    const deal = await prisma.deal.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, name: true, email: true, image: true } },
        contact: { select: { id: true, firstName: true, lastName: true } },
        company: { select: { id: true, name: true, logo: true } },
        activities: {
          include: {
            owner: { select: { id: true, name: true, email: true, image: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    })

    if (!deal) {
      return NextResponse.json(
        { success: false, error: 'Deal not found', code: 'NOT_FOUND' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: deal })
  } catch (err) {
    console.error('[API /deals/:id GET]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}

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
    const parsed = dealSchema.partial().safeParse(body)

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

    const existingDeal = await prisma.deal.findUnique({ where: { id }, select: { stage: true } })

    const deal = await prisma.deal.update({
      where: { id },
      data: parsed.data,
      include: {
        owner: { select: { id: true, name: true, email: true, image: true } },
        contact: { select: { id: true, firstName: true, lastName: true } },
        company: { select: { id: true, name: true, logo: true } },
      },
    })

    // Log activity if stage changed
    if (parsed.data.stage && existingDeal && existingDeal.stage !== parsed.data.stage) {
      await logActivity({
        title: `Deal stage changed to ${parsed.data.stage}`,
        description: `Stage moved from ${existingDeal.stage} to ${parsed.data.stage}`,
        type: 'DEAL',
        userId: session.user.id!,
        dealId: deal.id,
        companyId: deal.companyId || undefined,
        contactId: deal.contactId || undefined,
      })
    }

    return NextResponse.json({ success: true, data: deal })
  } catch (err) {
    console.error('[API /deals/:id PATCH]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}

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
    await prisma.deal.delete({ where: { id } })
    return NextResponse.json({ success: true, data: null, message: 'Deal deleted' })
  } catch (err) {
    console.error('[API /deals/:id DELETE]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}
