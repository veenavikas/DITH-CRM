'use client'

import { useState } from 'react'
import { Plus, Search, Filter, Users } from 'lucide-react'
import { useContacts, useCreateContact } from '@/hooks/useContacts'
import { ContactCard } from '@/components/contacts/ContactCard'
import { ContactForm } from '@/components/contacts/ContactForm'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import type { ContactInput } from '@/lib/validations'
import { EmptyState } from '@/components/shared/EmptyState'
import { SkeletonCard } from '@/components/shared/LoadingSpinner'
import { LEAD_STATUS_LABELS } from '@/lib/constants'


export default function ContactsPage() {
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [page, setPage] = useState(1)

  // Debounce search
  const handleSearch = (value: string) => {
    setSearch(value)
    clearTimeout((window as unknown as Record<string, ReturnType<typeof setTimeout>>)._searchTimer)
    ;(window as unknown as Record<string, ReturnType<typeof setTimeout>>)._searchTimer = setTimeout(
      () => setDebouncedSearch(value),
      300
    )
  }

  const { data, isLoading, isError } = useContacts({
    page,
    search: debouncedSearch || undefined,
    status: statusFilter || undefined,
  })

  const createContact = useCreateContact()

  const onSubmit = async (formData: ContactInput) => {
    const result = await createContact.mutateAsync(formData)
    if (result.success) {
      setShowForm(false)
    }
  }

  const contacts = data && 'data' in data ? data.data : []
  const meta = data && 'meta' in data ? data.meta : null
  const total = meta?.total ?? 0

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-text-primary)]">Contacts</h1>
          <p className="text-sm text-[var(--color-text-tertiary)] mt-0.5">
            {isLoading ? 'Loading…' : `${total} contact${total !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button
          id="add-contact-btn"
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[var(--color-brand-accent)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-brand-accent-hover)] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add contact
        </button>
      </div>

      {/* Slide-over form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex">
          <button
            className="flex-1 bg-black/40"
            onClick={() => setShowForm(false)}
            aria-label="Close form"
          />
          <div className="w-full max-w-md bg-white shadow-xl flex flex-col animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between p-6 border-b border-[var(--color-border-default)]">
              <h2 className="font-semibold text-[var(--color-text-primary)]">New contact</h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                ✕
              </button>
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

      {/* Filters bar */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-tertiary)]" />
          <input
            id="contacts-search"
            type="search"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search contacts…"
            className="w-full pl-9 pr-3 py-2 text-sm border border-[var(--color-border-default)] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)] transition-all"
          />
        </div>

        {/* Status filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[var(--color-text-tertiary)]" />
          <select
            id="contacts-status-filter"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            className="text-sm border border-[var(--color-border-default)] rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)] transition-all"
          >
            <option value="">All statuses</option>
            {Object.entries(LEAD_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Content */}
      {isError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          Failed to load contacts. Please try again.
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : contacts.length === 0 ? (
        <EmptyState
          icon={<Users className="w-7 h-7 text-[var(--color-text-tertiary)]" />}
          title={debouncedSearch || statusFilter ? 'No contacts match your filters' : 'No contacts yet'}
          description={
            debouncedSearch || statusFilter
              ? 'Try adjusting your search or filter criteria.'
              : 'Start building your contact list by adding your first contact.'
          }
          action={
            !debouncedSearch && !statusFilter ? (
              <button
                onClick={() => setShowForm(true)}
                className="px-4 py-2 bg-[var(--color-brand-accent)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-brand-accent-hover)] transition-colors"
              >
                Add your first contact
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {contacts.map((contact) => (
            <ContactCard key={contact.id} contact={contact} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between mt-6 pt-6 border-t border-[var(--color-border-default)]">
          <p className="text-sm text-[var(--color-text-secondary)]">
            Showing {(page - 1) * meta.perPage + 1}–{Math.min(page * meta.perPage, meta.total)} of {meta.total}
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1.5 text-sm border border-[var(--color-border-default)] rounded-lg disabled:opacity-40 hover:bg-[var(--color-bg-subtle)] transition-colors"
            >
              Previous
            </button>
            <span className="text-sm text-[var(--color-text-secondary)]">
              {page} / {meta.totalPages}
            </span>
            <button
              disabled={page >= meta.totalPages}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1.5 text-sm border border-[var(--color-border-default)] rounded-lg disabled:opacity-40 hover:bg-[var(--color-bg-subtle)] transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
