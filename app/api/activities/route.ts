import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { activitySchema } from '@/lib/validations'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') ?? ''
    const contactId = searchParams.get('contactId') ?? ''
    const dealId = searchParams.get('dealId') ?? ''

    const where: any = {}
    if (type) where.type = type
    if (contactId) where.contactId = contactId
    if (dealId) where.dealId = dealId

    const activities = await prisma.activity.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        owner: { select: { id: true, name: true, image: true } },
        contact: { select: { id: true, firstName: true, lastName: true } },
        company: { select: { id: true, name: true } },
        deal: { select: { id: true, title: true } },
        project: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json({ success: true, data: activities })
  } catch (err) {
    console.error('[activities GET]', err)
    return NextResponse.json({ success: false, error: 'Failed to fetch activities' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const ownerId = (session.user as any).id ?? null

    const activity = await prisma.activity.create({
      data: {
        type: body.type || 'NOTE',
        title: body.title,
        description: body.description || null,
        contactId: body.contactId || null,
        dealId: body.dealId || null,
        projectId: body.projectId || null,
        companyId: body.companyId || null,
        ownerId,
        completedAt: body.completedAt ? new Date(body.completedAt) : null,
      },
      include: {
        owner: { select: { id: true, name: true, image: true } },
        contact: { select: { id: true, firstName: true, lastName: true } },
        company: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json({ success: true, data: activity }, { status: 201 })
  } catch (err) {
    console.error('[activities POST]', err)
    return NextResponse.json({ success: false, error: 'Failed to log activity' }, { status: 500 })
  }
}
