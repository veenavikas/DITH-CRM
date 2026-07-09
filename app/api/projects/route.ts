import { NextResponse } from 'next/server'
import { projectSchema } from '@/lib/validations'

const MOCK_PROJECTS = [
  { id: '1', name: 'CRM Migration', description: 'Migrate to new CRM', status: 'ACTIVE', type: 'INTERNAL', startDate: '2023-01-01', endDate: '2023-12-31', progress: 45, owner: { name: 'Admin User' }, company: { name: 'Acme Corp' }, _count: { milestones: 5, activities: 10 }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: '2', name: 'Website Redesign', description: 'Redesign corporate website', status: 'PLANNING', type: 'CLIENT', startDate: '2023-05-01', endDate: '2023-08-31', progress: 10, owner: { name: 'Manager User' }, company: { name: 'Globex' }, _count: { milestones: 3, activities: 2 }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
]

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const perPage = parseInt(searchParams.get('perPage') || '25')

    return NextResponse.json({
      success: true,
      data: MOCK_PROJECTS,
      meta: {
        total: MOCK_PROJECTS.length,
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
    const parsed = projectSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Validation failed' }, { status: 400 })
    }

    const project = { ...parsed.data, id: Date.now().toString(), createdAt: new Date().toISOString() }
    return NextResponse.json({ success: true, data: project }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ success: false, error: 'Error' }, { status: 500 })
  }
}
