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

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') ?? ''

    const tasks = await prisma.activity.findMany({
      where: {
        type: 'TASK',
      },
      orderBy: { createdAt: 'desc' },
      include: {
        owner: { select: { id: true, name: true, image: true } },
        contact: { select: { id: true, firstName: true, lastName: true } },
        company: { select: { id: true, name: true } },
        deal: { select: { id: true, title: true } },
      },
    })

    return NextResponse.json({ success: true, data: tasks })
  } catch (err) {
    console.error('[tasks GET]', err)
    return NextResponse.json({ success: false, error: 'Failed to fetch tasks' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { title, description, dueDate, dealId, contactId } = body

    if (!title) {
      return NextResponse.json({ success: false, error: 'Title is required' }, { status: 400 })
    }

    const ownerId = await getValidOwnerId((session.user as any).id)

    const task = await prisma.activity.create({
      data: {
        type: 'TASK',
        title: title.trim(),
        description: description?.trim() || null,
        dueDate: dueDate ? new Date(dueDate) : null,
        dealId: dealId || null,
        contactId: contactId || null,
        ownerId,
      },
      include: {
        owner: { select: { id: true, name: true } },
        deal: { select: { id: true, title: true } },
      },
    })

    return NextResponse.json({ success: true, data: task }, { status: 201 })
  } catch (err) {
    console.error('[tasks POST]', err)
    return NextResponse.json({ success: false, error: 'Failed to create task' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { id, completed } = body

    if (!id) {
      return NextResponse.json({ success: false, error: 'Task ID is required' }, { status: 400 })
    }

    const task = await prisma.activity.update({
      where: { id },
      data: {
        completedAt: completed ? new Date() : null,
      },
    })

    return NextResponse.json({ success: true, data: task })
  } catch (err) {
    console.error('[tasks PATCH]', err)
    return NextResponse.json({ success: false, error: 'Failed to update task' }, { status: 500 })
  }
}
