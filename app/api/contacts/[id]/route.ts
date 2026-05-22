import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { contactSchema } from '@/lib/validations'

interface Params {
  params: Promise<{ id: string }>
}

// ─── GET /api/contacts/[id] ───────────────────────────────────────────────────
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

    const contact = await prisma.contact.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, name: true, email: true, image: true } },
        company: { select: { id: true, name: true, logo: true } },
        deals: {
          include: {
            owner: { select: { id: true, name: true, email: true, image: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        activities: {
          include: {
            owner: { select: { id: true, name: true, email: true, image: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        emails: { orderBy: { sentAt: 'desc' }, take: 10 },
        _count: { select: { deals: true, activities: true } },
      },
    })

    if (!contact) {
      return NextResponse.json(
        { success: false, error: 'Contact not found', code: 'NOT_FOUND' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: contact })
  } catch (err) {
    console.error('[API /contacts/:id GET]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}

// ─── PATCH /api/contacts/[id] ─────────────────────────────────────────────────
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
    const parsed = contactSchema.partial().safeParse(body)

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

    const contact = await prisma.contact.update({
      where: { id },
      data: {
        ...rest,
        ...(email !== undefined ? { email: email || null } : {}),
        ...(phone !== undefined ? { phone: phone || null } : {}),
        ...(linkedIn !== undefined ? { linkedIn: linkedIn || null } : {}),
        ...(ownerId !== undefined ? { ownerId: ownerId || null } : {}),
        ...(companyId !== undefined ? { companyId: companyId || null } : {}),
      },
      include: {
        owner: { select: { id: true, name: true, email: true, image: true } },
        company: { select: { id: true, name: true, logo: true } },
      },
    })

    return NextResponse.json({ success: true, data: contact })
  } catch (err) {
    console.error('[API /contacts/:id PATCH]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}

// ─── DELETE /api/contacts/[id] ────────────────────────────────────────────────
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

    await prisma.contact.delete({ where: { id } })

    return NextResponse.json({ success: true, data: null, message: 'Contact deleted' })
  } catch (err) {
    console.error('[API /contacts/:id DELETE]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}
