import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { contactSchema, paginationSchema } from '@/lib/validations'

// Mock Data
const MOCK_CONTACTS = [
  { id: '1', firstName: 'John', lastName: 'Doe', email: 'john@acme.com', phone: '123-456-7890', title: 'CEO', leadStatus: 'NEW', tags: ['Decision Maker', 'Enterprise'], createdAt: new Date().toISOString(), owner: { name: 'Admin' }, company: { name: 'Acme Corp' }, _count: { deals: 2, activities: 5 } },
  { id: '2', firstName: 'Jane', lastName: 'Smith', email: 'jane@globex.com', phone: '098-765-4321', title: 'CTO', leadStatus: 'QUALIFIED', tags: ['Technical'], createdAt: new Date().toISOString(), owner: { name: 'Admin' }, company: { name: 'Globex Inc' }, _count: { deals: 1, activities: 2 } }
]

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Number(searchParams.get('page') ?? 1)
    const perPage = Number(searchParams.get('perPage') ?? 25)

    return NextResponse.json({
      success: true,
      data: MOCK_CONTACTS,
      meta: {
        total: MOCK_CONTACTS.length,
        page,
        perPage,
        totalPages: 1,
      },
    })
  } catch (err) {
    return NextResponse.json({ success: false, error: 'Error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = contactSchema.safeParse(body)
    
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Validation failed' }, { status: 400 })
    }

    const contact = { ...parsed.data, id: Date.now().toString(), createdAt: new Date().toISOString() }
    return NextResponse.json({ success: true, data: contact }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ success: false, error: 'Error' }, { status: 500 })
  }
}
