import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { getValidOwnerId } from '@/lib/getValidOwnerId'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const meetings = await prisma.activity.findMany({
      where: {
        type: 'MEETING',
      },
      orderBy: { dueDate: 'asc' },
      include: {
        owner: { select: { id: true, name: true, image: true } },
        contact: { select: { id: true, firstName: true, lastName: true, email: true } },
        company: { select: { id: true, name: true } },
        deal: { select: { id: true, title: true } },
      },
    })

    return NextResponse.json({ success: true, data: meetings })
  } catch (err) {
    console.error('[meetings GET]', err)
    return NextResponse.json({ success: false, error: 'Failed to fetch meetings' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { title, description, dueDate, contactId, dealId, outcome } = body

    if (!title) {
      return NextResponse.json({ success: false, error: 'Title is required' }, { status: 400 })
    }

    const ownerId = await getValidOwnerId((session.user as any).id)

    const meeting = await prisma.activity.create({
      data: {
        type: 'MEETING',
        title: title.trim(),
        description: description?.trim() || null,
        dueDate: dueDate ? new Date(dueDate) : new Date(),
        outcome: outcome || 'Video Call',
        contactId: contactId || null,
        dealId: dealId || null,
        ownerId,
      },
      include: {
        owner: { select: { id: true, name: true } },
        contact: { select: { id: true, firstName: true, lastName: true } },
      },
    })

    return NextResponse.json({ success: true, data: meeting }, { status: 201 })
  } catch (err) {
    console.error('[meetings POST]', err)
    return NextResponse.json({ success: false, error: 'Failed to schedule meeting' }, { status: 500 })
  }
}
