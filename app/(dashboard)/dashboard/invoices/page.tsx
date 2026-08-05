'use client'

import { useState, useEffect } from 'react'
import { FileText, Plus, Search, DollarSign, CheckCircle2, Clock, Printer, Send, Filter } from 'lucide-react'
import { toast } from 'sonner'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { InvoiceModal } from '@/components/invoices/InvoiceModal'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

interface Invoice {
  id: string
  number: string
  clientName: string
  clientEmail: string
  amount: number
  status: 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE'
  dueDate: string
  createdAt: string
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)

  const loadInvoices = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/invoices')
      const json = await res.json()
      if (json.success) {
        setInvoices(json.data)
      }
    } catch {
      toast.error('Failed to load invoices')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadInvoices()
  }, [])

  const filteredInvoices = invoices.filter(inv =>
    inv.clientName.toLowerCase().includes(search.toLowerCase()) ||
    inv.number.toLowerCase().includes(search.toLowerCase())
  )

  const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.amount, 0)
  const totalPaid = invoices.filter(i => i.status === 'PAID').reduce((sum, inv) => sum + inv.amount, 0)
  const totalPending = invoices.filter(i => i.status !== 'PAID').reduce((sum, inv) => sum + inv.amount, 0)

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)] tracking-tight">Invoices & Billing</h1>
          <p className="text-[13px] text-[var(--color-text-tertiary)] mt-0.5">
            Create, track, and manage client commercial invoices and payments
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" /> Create Invoice
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Total Billed</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">₹{totalInvoiced.toLocaleString()}</p>
        </div>
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-emerald-600">Total Collected</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">₹{totalPaid.toLocaleString()}</p>
        </div>
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-amber-600">Pending Receivables</p>
          <p className="text-2xl font-bold text-amber-700 mt-1">₹{totalPending.toLocaleString()}</p>
        </div>
      </div>

      {/* Filter / Search */}
      <div className="relative w-72">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
        <input
          type="text"
          placeholder="Search invoice number or client..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
        />
      </div>

      {isLoading ? (
        <PageLoader />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Invoice #</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-blue-600">{inv.number}</td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-slate-900">{inv.clientName}</p>
                    <p className="text-[11px] text-slate-400 font-mono">{inv.clientEmail}</p>
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900">₹{inv.amount.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      'px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider',
                      inv.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' :
                      inv.status === 'SENT' ? 'bg-blue-100 text-blue-800' :
                      'bg-slate-100 text-slate-700'
                    )}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{format(new Date(inv.dueDate), 'MMM d, yyyy')}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setSelectedInvoice(inv)}
                      className="px-2.5 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition-colors"
                    >
                      View / Print
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Invoice Modal */}
      {(showCreateModal || selectedInvoice) && (
        <InvoiceModal
          initialClient={{
            name: selectedInvoice?.clientName || 'Acme Technologies',
            email: selectedInvoice?.clientEmail || 'billing@acme.tech',
          }}
          onClose={() => {
            setShowCreateModal(false)
            setSelectedInvoice(null)
          }}
        />
      )}
    </div>
  )
}
