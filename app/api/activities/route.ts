import { NextResponse } from 'next/server'

const MOCK_ACTIVITIES = [
  { id: '1', type: 'CALL', title: 'Call with Acme', content: 'Discussed Q3 renewal', createdAt: new Date().toISOString(), owner: { name: 'Admin User' }, contact: { firstName: 'John', lastName: 'Doe' }, company: { name: 'Acme Corp' } },
  { id: '2', type: 'EMAIL', title: 'Sent proposal', content: 'Emailed the enterprise proposal to Globex', createdAt: new Date(Date.now() - 86400000).toISOString(), owner: { name: 'Manager User' }, contact: { firstName: 'Jane', lastName: 'Smith' }, company: { name: 'Globex' } }
]

export async function GET(request: Request) {
  try {
    return NextResponse.json({ success: true, data: MOCK_ACTIVITIES })
  } catch (err) {
    return NextResponse.json({ success: false, error: 'Internal error' }, { status: 500 })
  }
}
