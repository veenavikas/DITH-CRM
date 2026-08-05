import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q')?.trim() ?? ''

    if (!q || q.length < 2) {
      return NextResponse.json({ success: true, data: [], query: q })
    }

    const term = `%${q}%`

    const [contacts, deals, companies, projects] = await Promise.all([
      prisma.contact.findMany({
        where: {
          OR: [
            { firstName: { contains: q, mode: 'insensitive' } },
            { lastName: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } },
            { phone: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          title: true,
          company: { select: { name: true } },
        },
      }),
      prisma.deal.findMany({
        where: {
          OR: [
            { title: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: {
          id: true,
          title: true,
          stage: true,
          value: true,
          currency: true,
          company: { select: { name: true } },
        },
      }),
      prisma.company.findMany({
        where: {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { industry: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: {
          id: true,
          name: true,
          industry: true,
          city: true,
          country: true,
        },
      }),
      prisma.project.findMany({
        where: {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: {
          id: true,
          name: true,
          status: true,
          type: true,
          company: { select: { name: true } },
        },
      }),
    ])

    const results = [
      ...contacts.map((c) => ({
        id: c.id,
        type: 'contact' as const,
        title: `${c.firstName} ${c.lastName}`,
        subtitle: [c.title, c.company?.name].filter(Boolean).join(' · ') || c.email || '',
        href: `/dashboard/contacts/${c.id}`,
      })),
      ...deals.map((d) => ({
        id: d.id,
        type: 'deal' as const,
        title: d.title,
        subtitle: [d.stage.replace('_', ' '), d.company?.name].filter(Boolean).join(' · '),
        href: `/dashboard/deals`,
      })),
      ...companies.map((co) => ({
        id: co.id,
        type: 'company' as const,
        title: co.name,
        subtitle: [co.industry, co.city].filter(Boolean).join(' · '),
        href: `/dashboard/companies`,
      })),
      ...projects.map((p) => ({
        id: p.id,
        type: 'project' as const,
        title: p.name,
        subtitle: [p.type.replace('_', ' '), p.company?.name].filter(Boolean).join(' · '),
        href: `/dashboard/projects`,
      })),
    ]

    return NextResponse.json({ success: true, data: results, query: q })
  } catch (err) {
    console.error('[search]', err)
    return NextResponse.json({ success: false, error: 'Search failed' }, { status: 500 })
  }
}
