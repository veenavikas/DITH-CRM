'use client'

import { useState } from 'react'
import { Plus, Search, Building2 } from 'lucide-react'
import { useCompanies, useCreateCompany } from '@/hooks/useCompanies'
import { CompanyCard } from '@/components/companies/CompanyCard'
import { CompanyForm } from '@/components/companies/CompanyForm'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import type { CompanyInput } from '@/lib/validations'

export default function CompaniesPage() {
  const [search, setSearch] = useState('')
  const { data, isLoading } = useCompanies()
  const createCompany = useCreateCompany()
  const [showForm, setShowForm] = useState(false)

  const companies = data?.success 
    ? data.data.filter(c => c.name.toLowerCase().includes(search.toLowerCase())) 
    : []

  const onSubmit = async (formData: CompanyInput) => {
    const result = await createCompany.mutateAsync(formData)
    if (result.success) setShowForm(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-text-primary)]">Companies</h1>
          <p className="text-sm text-[var(--color-text-tertiary)] mt-0.5">
            Manage client organizations and key accounts
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[var(--color-brand-accent)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-brand-accent-hover)] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add company
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-tertiary)]" />
        <input
          type="text"
          placeholder="Search companies by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)] transition-all"
        />
      </div>

      {isLoading ? (
        <PageLoader />
      ) : companies.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies.map((company) => (
            <CompanyCard key={company.id} company={company} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 bg-[var(--color-bg-surface)] rounded-2xl border border-dashed border-[var(--color-border-default)]">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-400 mb-4">
            <Building2 className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">No companies found</h3>
          <p className="text-[var(--color-text-tertiary)] text-sm max-w-xs text-center mt-1">
            {search ? 'Try a different search term.' : 'Add your first client company to start linking contacts and deals.'}
          </p>
          {!search && (
            <button
              onClick={() => setShowForm(true)}
              className="mt-6 px-4 py-2 bg-[var(--color-brand-accent)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-brand-accent-hover)] transition-colors"
            >
              Add first company
            </button>
          )}
        </div>
      )}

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
              <h2 className="font-semibold text-[var(--color-text-primary)]">Add company</h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 p-6 overflow-y-auto">
              <CompanyForm
                onSubmit={onSubmit}
                onCancel={() => setShowForm(false)}
                isLoading={createCompany.isPending}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
