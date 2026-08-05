import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const contacts = await prisma.contact.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        company: { select: { name: true } },
        _count: { select: { deals: true, activities: true } },
      },
    })

    const duplicates: { reason: string; primary: any; duplicate: any }[] = []
    const seenEmails = new Map<string, any>()
    const seenPhones = new Map<string, any>()

    for (const contact of contacts) {
      // 1. Email check
      if (contact.email?.trim()) {
        const lowerEmail = contact.email.trim().toLowerCase()
        if (seenEmails.has(lowerEmail)) {
          duplicates.push({
            reason: `Matching email address (${contact.email})`,
            primary: seenEmails.get(lowerEmail),
            duplicate: contact,
          })
        } else {
          seenEmails.set(lowerEmail, contact)
        }
      }

      // 2. Phone check
      if (contact.phone?.trim()) {
        const cleanPhone = contact.phone.replace(/\D/g, '')
        if (cleanPhone.length >= 7) {
          if (seenPhones.has(cleanPhone)) {
            duplicates.push({
              reason: `Matching phone number (${contact.phone})`,
              primary: seenPhones.get(cleanPhone),
              duplicate: contact,
            })
          } else {
            seenPhones.set(cleanPhone, contact)
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        totalDuplicates: duplicates.length,
        clusters: duplicates,
      },
    })
  } catch (err) {
    console.error('[contacts/duplicates GET]', err)
    return NextResponse.json({ success: false, error: 'Failed to scan duplicates' }, { status: 500 })
  }
}

// POST endpoint: Merge duplicate into primary contact
export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { primaryId, duplicateId } = body

    if (!primaryId || !duplicateId) {
      return NextResponse.json({ success: false, error: 'primaryId and duplicateId are required' }, { status: 400 })
    }

    // Reassign activities and deals from duplicate to primary
    await prisma.$transaction([
      prisma.activity.updateMany({
        where: { contactId: duplicateId },
        data: { contactId: primaryId },
      }),
      prisma.deal.updateMany({
        where: { contactId: duplicateId },
        data: { contactId: primaryId },
      }),
      prisma.emailLog.updateMany({
        where: { contactId: duplicateId },
        data: { contactId: primaryId },
      }),
      prisma.contact.delete({
        where: { id: duplicateId },
      }),
    ])

    return NextResponse.json({
      success: true,
      message: 'Contacts merged successfully',
    })
  } catch (err) {
    console.error('[contacts/duplicates POST]', err)
    return NextResponse.json({ success: false, error: 'Failed to merge contacts' }, { status: 500 })
  }
}
