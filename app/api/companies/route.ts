import { NextResponse } from 'next/server'
import { companySchema } from '@/lib/validations'

const MOCK_COMPANIES = [
  { id: '1', name: 'Acme Corp', industry: 'Technology', size: '1000+', website: 'acme.com', city: 'San Francisco', _count: { contacts: 5, deals: 2, projects: 1 } },
  { id: '2', name: 'Globex', industry: 'Manufacturing', size: '50-200', website: 'globex.com', city: 'New York', _count: { contacts: 2, deals: 1, projects: 0 } },
  { id: '3', name: 'Initech', industry: 'Software', size: '200-500', website: 'initech.com', city: 'Austin', _count: { contacts: 3, deals: 4, projects: 2 } }
]

export async function GET() {
  return NextResponse.json({ success: true, data: MOCK_COMPANIES })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = companySchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Validation failed' }, { status: 400 })
    }

    const company = { ...parsed.data, id: Date.now().toString(), createdAt: new Date().toISOString() }
    return NextResponse.json({ success: true, data: company }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ success: false, error: 'Error' }, { status: 500 })
  }
}
