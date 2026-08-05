import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    // Return sample invoices combined with deals for quick billing access
    const deals = await prisma.deal.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        company: { select: { name: true } },
        contact: { select: { firstName: true, lastName: true, email: true } },
      },
    })

    const invoices = deals.map((deal, idx) => ({
      id: `INV-2026-0${idx + 1}`,
      number: `INV-2026-0${idx + 1}`,
      clientName: deal.company?.name || `${deal.contact?.firstName} ${deal.contact?.lastName}`,
      clientEmail: deal.contact?.email || 'billing@client.com',
      amount: deal.value,
      status: idx === 0 ? 'PAID' : idx === 1 ? 'SENT' : 'DRAFT',
      dueDate: new Date(Date.now() + (idx + 1) * 7 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: deal.createdAt.toISOString(),
    }))

    return NextResponse.json({ success: true, data: invoices })
  } catch (err) {
    console.error('[invoices GET]', err)
    return NextResponse.json({ success: false, error: 'Failed to fetch invoices' }, { status: 500 })
  }
}
