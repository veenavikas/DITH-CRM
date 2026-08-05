'use client'

import { useState } from 'react'
import { User, Search, Plus, Filter, Download, MoreHorizontal, Trash2, Pencil, Upload, CopyCheck } from 'lucide-react'
import { useContacts, useDeleteContact } from '@/hooks/useContacts'
import { useCreateContact } from '@/hooks/useContacts'
import { ContactForm } from '@/components/contacts/ContactForm'
import { ImportModal } from '@/components/contacts/ImportModal'
import { DuplicateDetectorModal } from '@/components/contacts/DuplicateDetectorModal'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { cn } from '@/lib/utils'
import { LEAD_STATUS_COLORS, LEAD_STATUS_LABELS } from '@/lib/constants'
import type { Contact } from '@/types'
import type { ContactInput } from '@/lib/validations'
import { useQueryClient } from '@tanstack/react-query'

export default function ContactsPage() {
  const [showForm, setShowForm] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [showDuplicates, setShowDuplicates] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [selectedContacts, setSelectedContacts] = useState<Set<string>>(new Set())
  const [editContact, setEditContact] = useState<Contact | null>(null)

  const queryClient = useQueryClient()
  const { data, isLoading } = useContacts({ search, status: statusFilter, page, perPage: 25 })
  const createContact = useCreateContact()
  const deleteContact = useDeleteContact()

  const contacts = data?.success ? (data as any).data as Contact[] : []
  const meta = data?.success ? (data as any).meta : { total: 0, page: 1, totalPages: 1 }

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedContacts(new Set(contacts.map(c => c.id)))
    else setSelectedContacts(new Set())
  }

  const handleSelectOne = (id: string) => {
    const next = new Set(selectedContacts)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelectedContacts(next)
  }

  const onSubmit = async (formData: ContactInput) => {
    const result = await createContact.mutateAsync(formData as any)
    if (result.success) setShowForm(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this contact? This cannot be undone.')) return
    setOpenMenuId(null)
    await deleteContact.mutateAsync(id)
  }

  const handleExport = () => {
    if (!contacts.length) return
    const rows = contacts.map(c => [
      `${c.firstName} ${c.lastName}`,
      c.email ?? '',
      c.phone ?? '',
      c.title ?? '',
      c.company?.name ?? '',
      c.leadStatus,
    ])
    const csv = [
      ['Name', 'Email', 'Phone', 'Title', 'Company', 'Status'],
      ...rows,
    ].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'contacts.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-text-primary)] tracking-tight">Contacts</h1>
          <p className="text-[var(--color-text-secondary)] text-[13px] mt-0.5">
            {meta.total > 0 ? `${meta.total} contact${meta.total !== 1 ? 's' : ''}` : 'Manage your rolodex and relationships.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowDuplicates(true)}
            className="h-8 px-3 flex items-center gap-1.5 text-[13px] font-medium rounded border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 transition-colors shadow-sm"
          >
            <CopyCheck className="w-3.5 h-3.5 text-amber-600" /> Duplicates
          </button>
          <button
            onClick={() => setShowImport(true)}
            className="h-8 px-3 flex items-center gap-1.5 text-[13px] font-medium rounded border border-[var(--color-border-default)] bg-white text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] transition-colors shadow-sm"
          >
            <Upload className="w-3.5 h-3.5" /> Import
          </button>
          <button
            onClick={handleExport}
            className="h-8 px-3 flex items-center gap-1.5 text-[13px] font-medium rounded border border-[var(--color-border-default)] bg-white text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5" /> Export
          </button>
          <button
            onClick={() => { setEditContact(null); setShowForm(true) }}
            className="h-8 px-3 flex items-center gap-1.5 text-[13px] font-medium rounded bg-[var(--color-brand-primary)] text-white hover:bg-slate-800 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> New Contact
          </button>
        </div>
      </div>

      {/* Slide-over form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex">
          <button className="flex-1 bg-black/40" onClick={() => setShowForm(false)} aria-label="Close form" />
          <div className="w-full max-w-md bg-white shadow-xl flex flex-col animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between p-6 border-b border-[var(--color-border-default)]">
              <h2 className="font-semibold text-[var(--color-text-primary)]">{editContact ? 'Edit Contact' : 'New Contact'}</h2>
              <button onClick={() => setShowForm(false)} className="text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors">✕</button>
            </div>
            <div className="flex-1 p-6 overflow-y-auto">
              <ContactForm
                onSubmit={onSubmit}
                onCancel={() => setShowForm(false)}
                isLoading={createContact.isPending}
              />
            </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImport && (
        <ImportModal
          onClose={() => setShowImport(false)}
          onImported={() => {
            setShowImport(false)
            queryClient.invalidateQueries({ queryKey: ['contacts'] })
          }}
        />
      )}

      {/* Duplicate Detector Modal */}
      {showDuplicates && (
        <DuplicateDetectorModal
          onClose={() => setShowDuplicates(false)}
        />
      )}

      {/* Table */}
      <div className="flex-1 bg-white rounded border border-[var(--color-border-default)] shadow-sm flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="px-3 py-2 border-b border-[var(--color-border-default)] flex items-center justify-between bg-[var(--color-bg-base)]">
          <div className="flex items-center gap-2">
            {selectedContacts.size > 0 && (
              <span className="text-xs font-medium text-[var(--color-brand-accent)] bg-blue-50 px-2 py-1 rounded">
                {selectedContacts.size} selected
              </span>
            )}
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
              <input
                type="text"
                placeholder="Search contacts..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                className="w-full pl-8 pr-3 py-1.5 text-[13px] border border-[var(--color-border-default)] rounded bg-white focus:outline-none focus:border-[var(--color-brand-accent)] transition-colors"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
              className="h-7 px-2 text-[13px] border border-[var(--color-border-default)] rounded bg-white text-[var(--color-text-secondary)] focus:outline-none focus:border-[var(--color-brand-accent)] transition-colors"
            >
              <option value="">All statuses</option>
              {Object.entries(LEAD_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Table Wrapper */}
        <div className="flex-1 overflow-auto">
          {isLoading ? (
            <PageLoader />
          ) : contacts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-20 text-center">
              <User className="w-10 h-10 text-[var(--color-border-strong)] mb-3" />
              <p className="text-[14px] font-medium text-[var(--color-text-secondary)]">No contacts found</p>
              <p className="text-[12px] text-[var(--color-text-tertiary)] mt-1">
                {search || statusFilter ? 'Try adjusting your filters' : 'Add your first contact to get started'}
              </p>
            </div>
          ) : (
            <table className="w-full text-left whitespace-nowrap">
              <thead className="sticky top-0 z-10 bg-[var(--color-bg-base)] border-b border-[var(--color-border-default)] shadow-sm">
                <tr className="text-[11px] font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider">
                  <th className="px-4 py-3 w-[40px]">
                    <input
                      type="checkbox"
                      className="rounded border-[var(--color-border-default)] text-[var(--color-brand-accent)]"
                      checked={contacts.length > 0 && selectedContacts.size === contacts.length}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Company</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3 w-[40px]"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-default)]">
                {contacts.map((contact) => {
                  const isSelected = selectedContacts.has(contact.id)
                  const statusColor = LEAD_STATUS_COLORS[contact.leadStatus] ?? 'bg-gray-50 text-gray-700'
                  return (
                    <tr
                      key={contact.id}
                      className={cn(
                        'hover:bg-[var(--color-bg-base)] transition-colors group cursor-default',
                        isSelected && 'bg-blue-50/50'
                      )}
                    >
                      <td className="px-4 py-2">
                        <input
                          type="checkbox"
                          className="rounded border-[var(--color-border-default)] text-[var(--color-brand-accent)]"
                          checked={isSelected}
                          onChange={() => handleSelectOne(contact.id)}
                        />
                      </td>
                      <td className="px-4 py-2">
                        <div className="flex items-center gap-2">
                          {contact.avatar ? (
                            <img src={contact.avatar} alt="" className="w-6 h-6 rounded-full object-cover border border-slate-200" />
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 shrink-0">
                              <span className="text-[9px] font-bold text-slate-500">
                                {contact.firstName[0]}{contact.lastName[0]}
                              </span>
                            </div>
                          )}
                          <span className="text-[13px] font-medium text-[var(--color-text-primary)]">
                            {contact.firstName} {contact.lastName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-2 text-[13px] text-[var(--color-text-secondary)]">{contact.title ?? '—'}</td>
                      <td className="px-4 py-2 text-[13px] font-medium text-[var(--color-brand-accent)] hover:underline cursor-pointer">
                        {contact.company?.name ?? '—'}
                      </td>
                      <td className="px-4 py-2 text-[13px] text-[var(--color-text-secondary)]">{contact.email ?? '—'}</td>
                      <td className="px-4 py-2 text-[13px] text-[var(--color-text-secondary)]">{contact.phone ?? '—'}</td>
                      <td className="px-4 py-2">
                        <span className={cn('px-2 py-0.5 rounded text-[11px] font-semibold', statusColor)}>
                          {LEAD_STATUS_LABELS[contact.leadStatus] ?? contact.leadStatus}
                        </span>
                      </td>
                      <td className="px-4 py-2">
                        {contact.leadScore != null ? (
                          <div className="flex items-center gap-1.5">
                            <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={cn(
                                  'h-full rounded-full',
                                  contact.leadScore >= 70 ? 'bg-green-500' :
                                  contact.leadScore >= 40 ? 'bg-amber-500' : 'bg-red-400'
                                )}
                                style={{ width: `${contact.leadScore}%` }}
                              />
                            </div>
                            <span className="text-[11px] text-[var(--color-text-tertiary)]">{contact.leadScore}</span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[var(--color-text-tertiary)]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-2 relative">
                        <button
                          onClick={() => setOpenMenuId(openMenuId === contact.id ? null : contact.id)}
                          className="p-1 rounded text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-border-default)] opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                        {openMenuId === contact.id && (
                          <div className="absolute right-2 top-full mt-1 w-36 bg-white border border-[var(--color-border-default)] rounded-md shadow-lg z-20 overflow-hidden">
                            <button
                              onClick={() => { setEditContact(contact); setShowForm(true); setOpenMenuId(null) }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-[13px] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-base)] transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button
                              onClick={() => handleDelete(contact.id)}
                              className="w-full flex items-center gap-2 px-3 py-2 text-[13px] text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-[var(--color-border-default)] flex items-center justify-between bg-white text-[12px] text-[var(--color-text-secondary)]">
          <span>
            {meta.total > 0
              ? `Showing ${((page - 1) * 25) + 1}–${Math.min(page * 25, meta.total)} of ${meta.total} contacts`
              : '0 contacts'}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-2 py-1 rounded border border-[var(--color-border-default)] hover:bg-[var(--color-bg-subtle)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <span className="px-2 font-medium">{page} / {meta.totalPages || 1}</span>
            <button
              onClick={() => setPage(p => Math.min(meta.totalPages, p + 1))}
              disabled={page >= meta.totalPages}
              className="px-2 py-1 rounded border border-[var(--color-border-default)] hover:bg-[var(--color-bg-subtle)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
