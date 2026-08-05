import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { getValidOwnerId } from '@/lib/getValidOwnerId'

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, contactName, email, phone, source, createDeal, dealValue, leadId } = body

    if (!name || !contactName) {
      return NextResponse.json({ success: false, error: 'Company name and contact name are required' }, { status: 400 })
    }

    const ownerId = await getValidOwnerId((session.user as any).id)
    const cleanEmail = email && email.trim() !== '' ? email.trim().toLowerCase() : null

    // Split contactName into firstName and lastName
    const nameParts = contactName.trim().split(' ')
    const firstName = nameParts[0] || 'Unknown'
    const lastName = nameParts.slice(1).join(' ') || 'Lead'

    // Perform atomic creation
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create or find company
      let company = await tx.company.findFirst({
        where: { name: { equals: name.trim(), mode: 'insensitive' } },
      })
      if (!company) {
        company = await tx.company.create({
          data: { name: name.trim() },
        })
      }

      // 2. Create or find contact linked to company
      let contact = cleanEmail
        ? await tx.contact.findUnique({ where: { email: cleanEmail } })
        : null

      if (contact) {
        // Update existing contact status and company link
        contact = await tx.contact.update({
          where: { id: contact.id },
          data: {
            companyId: company.id,
            leadStatus: 'QUALIFIED',
            phone: phone?.trim() || contact.phone,
          },
        })
      } else {
        contact = await tx.contact.create({
          data: {
            firstName,
            lastName,
            email: cleanEmail,
            phone: phone?.trim() || null,
            source: source || 'Lead Conversion',
            leadStatus: 'QUALIFIED',
            companyId: company.id,
            ownerId,
          },
        })
      }

      // 3. Create deal if requested
      let deal = null
      if (createDeal) {
        deal = await tx.deal.create({
          data: {
            title: `${name.trim()} - Project Deal`,
            value: Number(dealValue) || 50000,
            currency: 'INR',
            stage: 'DISCOVERY',
            probability: 25,
            companyId: company.id,
            contactId: contact.id,
            ownerId,
          },
        })
      }

      // 4. Update source lead contact status if leadId provided
      if (leadId) {
        await tx.contact.update({
          where: { id: leadId },
          data: { leadStatus: 'QUALIFIED' },
        }).catch(() => {})
      }

      // 5. Create activity record for conversion tracking
      await tx.activity.create({
        data: {
          type: 'NOTE',
          title: `Converted Lead into ${name.trim()}`,
          description: `Lead converted by ${session.user.name || 'User'}. Company: ${company.name}, Contact: ${contact.firstName} ${contact.lastName}`,
          companyId: company.id,
          contactId: contact.id,
          dealId: deal?.id || null,
          ownerId,
        },
      })

      return { company, contact, deal }
    })

    return NextResponse.json({
      success: true,
      data: result,
      message: 'Lead successfully converted to Contact, Company, and Deal!',
    })
  } catch (err: any) {
    console.error('[leads/convert POST]', err)
    return NextResponse.json({ success: false, error: err?.message || 'Failed to convert lead' }, { status: 500 })
  }
}
