import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { contactId, toEmail, subject, body: emailBody, dealId } = body

    if (!contactId || !toEmail || !subject || !emailBody) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 })
    }

    const fromEmail = session.user.email || 'team@dithub.com'
    const ownerId = (session.user as any).id ?? null

    // 1. Save to EmailLog table
    const emailLog = await prisma.emailLog.create({
      data: {
        subject,
        body: emailBody,
        fromEmail,
        toEmail,
        contactId,
        opened: false,
      },
    })

    // 2. Create timeline Activity
    await prisma.activity.create({
      data: {
        type: 'EMAIL',
        title: `Sent Email: ${subject}`,
        description: emailBody.length > 200 ? `${emailBody.substring(0, 200)}...` : emailBody,
        contactId,
        dealId: dealId || null,
        ownerId,
        completedAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      data: emailLog,
      message: 'Email sent and logged successfully',
    })
  } catch (err) {
    console.error('[email/send POST]', err)
    return NextResponse.json({ success: false, error: 'Failed to send email' }, { status: 500 })
  }
}
