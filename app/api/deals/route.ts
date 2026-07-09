import { NextResponse } from 'next/server'
import { dealSchema } from '@/lib/validations'

const MOCK_DEALS = [
  { id: '1', title: 'Q3 License Renewal', value: 50000, currency: '$', stage: 'LEAD', probability: 20, contact: { firstName: 'John', lastName: 'Doe' }, company: { name: 'Acme Corp' }, owner: { name: 'Admin User' } },
  { id: '2', title: 'Enterprise Rollout', value: 150000, currency: '$', stage: 'NEGOTIATION', probability: 80, contact: { firstName: 'Jane', lastName: 'Smith' }, company: { name: 'Globex' }, owner: { name: 'Manager User' } },
  { id: '3', title: 'Initial Consultation', value: 5000, currency: '$', stage: 'DISCOVERY', probability: 40, contact: { firstName: 'Peter', lastName: 'Gibbons' }, company: { name: 'Initech' }, owner: { name: 'Admin User' } }
]

export async function GET(request: Request) {
  return NextResponse.json({ success: true, data: MOCK_DEALS })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = dealSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Validation failed' }, { status: 400 })
    }

    const deal = { ...parsed.data, id: Date.now().toString(), createdAt: new Date().toISOString() }
    return NextResponse.json({ success: true, data: deal }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ success: false, error: 'Error' }, { status: 500 })
  }
}
