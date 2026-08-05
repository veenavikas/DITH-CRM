import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import type { LeadStatus } from '@/types'

const VALID_STATUSES: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST']

function normaliseStatus(raw: string): LeadStatus {
  const up = raw.trim().toUpperCase()
  return VALID_STATUSES.includes(up as LeadStatus) ? (up as LeadStatus) : 'NEW'
}

export interface ImportRow {
  firstName: string
  lastName: string
  email?: string
  phone?: string
  title?: string
  company?: string   // company name — will try to find/create
  source?: string
  leadStatus?: string
  tags?: string      // comma-separated
}

export interface ImportResult {
  created: number
  skipped: number
  errors: { row: number; reason: string }[]
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json() as { rows: ImportRow[] }
    const { rows } = body

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ success: false, error: 'No rows provided' }, { status: 400 })
    }

    const result: ImportResult = { created: 0, skipped: 0, errors: [] }
    const ownerId = (session.user as any).id ?? null

    // Cache company lookups to avoid repeated DB hits
    const companyCache: Record<string, string> = {}

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]

      // Validate required fields
      if (!row.firstName?.trim() || !row.lastName?.trim()) {
        result.errors.push({ row: i + 1, reason: 'Missing first name or last name' })
        continue
      }

      // Duplicate email check
      if (row.email?.trim()) {
        const existing = await prisma.contact.findUnique({
          where: { email: row.email.trim() },
          select: { id: true },
        })
        if (existing) {
          result.skipped++
          continue
        }
      }

      // Resolve or create company
      let companyId: string | null = null
      const companyName = row.company?.trim()
      if (companyName) {
        if (companyCache[companyName]) {
          companyId = companyCache[companyName]
        } else {
          // Company.name has no @unique — use findFirst + create
          let company = await prisma.company.findFirst({
            where: { name: { equals: companyName, mode: 'insensitive' } },
            select: { id: true },
          })
          if (!company) {
            company = await prisma.company.create({
              data: { name: companyName },
              select: { id: true },
            })
          }
          companyCache[companyName] = company.id
          companyId = company.id
        }
      }

      try {
        await prisma.contact.create({
          data: {
            firstName: row.firstName.trim(),
            lastName: row.lastName.trim(),
            email: row.email?.trim() || null,
            phone: row.phone?.trim() || null,
            title: row.title?.trim() || null,
            source: row.source?.trim() || null,
            leadStatus: normaliseStatus(row.leadStatus ?? ''),
            tags: row.tags ? row.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
            companyId,
            ownerId,
          },
        })
        result.created++
      } catch (err: any) {
        result.errors.push({ row: i + 1, reason: err?.message ?? 'Unknown error' })
      }
    }

    return NextResponse.json({ success: true, data: result })
  } catch (err) {
    console.error('[contacts/import POST]', err)
    return NextResponse.json({ success: false, error: 'Import failed' }, { status: 500 })
  }
}
