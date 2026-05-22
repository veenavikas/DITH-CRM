import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { milestoneSchema } from '@/lib/validations'
import { logActivity } from '@/lib/activities'

interface Params {
  params: Promise<{ id: string }>
}

// ─── PATCH /api/milestones/[id] ───────────────────────────────────────────────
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
    const parsed = milestoneSchema.partial().safeParse(body)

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

    const existingMilestone = await prisma.milestone.findUnique({ where: { id }, select: { completed: true, title: true } })

    const milestone = await prisma.milestone.update({
      where: { id },
      data: parsed.data,
      include: {
        project: { select: { id: true, name: true, companyId: true } }
      }
    })

    // Log activity if marked as completed
    if (parsed.data.completed === true && existingMilestone && !existingMilestone.completed) {
      await logActivity({
        title: `Milestone Completed: ${milestone.title}`,
        description: `Project: ${milestone.project.name}`,
        type: 'MILESTONE',
        userId: session.user.id!,
        projectId: milestone.projectId,
        companyId: milestone.project.companyId || undefined,
      })
    }

    return NextResponse.json({ success: true, data: milestone })
  } catch (err) {
    console.error('[API /milestones/:id PATCH]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}

// ─── DELETE /api/milestones/[id] ──────────────────────────────────────────────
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

    await prisma.milestone.delete({ where: { id } })

    return NextResponse.json({ success: true, data: null, message: 'Milestone deleted' })
  } catch (err) {
    console.error('[API /milestones/:id DELETE]', err)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}
