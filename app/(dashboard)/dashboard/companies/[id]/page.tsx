'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Building2,
  Globe,
  Settings,
  Trash2,
  Users,
  TrendingUp,
  FolderKanban,
  ExternalLink,
  MapPin,
  Calendar,
  Briefcase
} from 'lucide-react'
import { useCompany, useUpdateCompany, useDeleteCompany } from '@/hooks/useCompanies'
import { CompanyForm } from '@/components/companies/CompanyForm'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import type { CompanyInput } from '@/lib/validations'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import Link from 'next/link'

export default function CompanyProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { data, isLoading } = useCompany(id)
  const updateCompany = useUpdateCompany(id)
  const deleteCompany = useDeleteCompany()

  const [showEditForm, setShowEditForm] = useState(false)

  if (isLoading) return <PageLoader />
  if (!data?.success || !data.data) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <h2 className="text-xl font-semibold text-[var(--color-text-primary)]">Company not found</h2>
        <button
          onClick={() => router.push('/dashboard/companies')}
          className="mt-4 text-[var(--color-brand-accent)] hover:underline"
        >
          Back to companies
        </button>
      </div>
    )
  }

  const company = data.data
  const totalRevenue = company.deals?.filter(d => d.stage === 'CLOSED_WON').reduce((sum, d) => sum + d.value, 0) || 0

  const handleUpdate = async (formData: CompanyInput) => {
    const result = await updateCompany.mutateAsync(formData)
    if (result.success) setShowEditForm(false)
  }

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this company? This will not delete associated contacts or deals, but will remove their association.')) {
      await deleteCompany.mutateAsync(id)
      router.push('/dashboard/companies')
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Breadcrumbs & Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowEditForm(true)}
            className="p-2 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] rounded-lg transition-all"
            title="Edit company"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button
            onClick={handleDelete}
            className="p-2 text-[var(--color-text-tertiary)] hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
            title="Delete company"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div className="flex items-start gap-6">
          <div className="w-20 h-20 rounded-2xl bg-white border border-[var(--color-border-default)] shadow-sm flex items-center justify-center shrink-0">
            {company.logo ? (
              <img src={company.logo} alt="" className="w-full h-full rounded-2xl object-cover" />
            ) : (
              <Building2 className="w-10 h-10 text-[var(--color-text-tertiary)]" />
            )}
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">{company.name}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--color-text-secondary)]">
              {company.website && (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:text-[var(--color-brand-accent)] transition-colors"
                >
                  <Globe className="w-4 h-4" />
                  {company.website.replace(/^https?:\/\//, '')}
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {(company.city || company.country) && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  {company.city}{company.city && company.country ? ', ' : ''}{company.country}
                </div>
              )}
              {company.industry && (
                <div className="flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4" />
                  {company.industry}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-[var(--color-border-default)] shadow-sm text-center min-w-[140px]">
            <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider mb-1">Lifetime Revenue</p>
            <p className="text-xl font-bold text-[var(--color-brand-accent)]">₹{totalRevenue.toLocaleString()}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-[var(--color-border-default)] shadow-sm text-center min-w-[140px]">
            <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider mb-1">Active Projects</p>
            <p className="text-xl font-bold text-[var(--color-text-primary)]">{company.projects?.filter(p => p.status === 'ACTIVE').length || 0}</p>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sidebar Info */}
        <div className="space-y-8">
          {/* Details */}
          <section className="bg-white p-6 rounded-2xl border border-[var(--color-border-default)] shadow-sm">
            <h3 className="font-semibold mb-4">About</h3>
            <div className="space-y-4">
              {company.notes && (
                <div>
                  <span className="text-[10px] uppercase font-bold text-[var(--color-text-tertiary)]">Notes</span>
                  <p className="text-sm mt-1 whitespace-pre-wrap">{company.notes}</p>
                </div>
              )}
              <div>
                <span className="text-[10px] uppercase font-bold text-[var(--color-text-tertiary)]">Company Size</span>
                <p className="text-sm mt-1">{company.size || 'Not specified'}</p>
              </div>
              {company.annualRevenue && (
                <div>
                  <span className="text-[10px] uppercase font-bold text-[var(--color-text-tertiary)]">Annual Revenue</span>
                  <p className="text-sm mt-1">₹{company.annualRevenue.toLocaleString()}</p>
                </div>
              )}
            </div>
          </section>

          {/* Contacts */}
          <section className="bg-white p-6 rounded-2xl border border-[var(--color-border-default)] shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Users className="w-4 h-4 text-[var(--color-brand-accent)]" />
                Contacts
              </h3>
              <span className="text-xs font-medium text-[var(--color-text-tertiary)]">{company.contacts?.length || 0}</span>
            </div>
            <div className="space-y-3">
              {company.contacts?.map((contact) => (
                <Link
                  key={contact.id}
                  href={`/dashboard/contacts/${contact.id}`}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--color-bg-subtle)] transition-colors group"
                >
                  <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xs">
                    {contact.firstName[0]}{contact.lastName[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate group-hover:text-[var(--color-brand-accent)] transition-colors">
                      {contact.firstName} {contact.lastName}
                    </p>
                    <p className="text-[10px] text-[var(--color-text-tertiary)] truncate">{contact.title}</p>
                  </div>
                </Link>
              ))}
              {(!company.contacts || company.contacts.length === 0) && (
                <p className="text-xs text-[var(--color-text-tertiary)] italic">No contacts linked.</p>
              )}
            </div>
          </section>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Active Projects */}
          <section className="bg-white p-6 rounded-2xl border border-[var(--color-border-default)] shadow-sm">
            <h3 className="font-semibold text-lg mb-6 flex items-center gap-2">
              <FolderKanban className="w-5 h-5 text-[var(--color-brand-accent)]" />
              Active Projects
            </h3>
            <div className="space-y-4">
              {company.projects?.filter(p => p.status === 'ACTIVE').map((project) => (
                <Link
                  key={project.id}
                  href={`/dashboard/projects/${project.id}`}
                  className="flex items-center justify-between p-4 rounded-xl border border-[var(--color-border-default)] hover:border-[var(--color-brand-accent)] hover:shadow-sm transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-orange-500">
                      <FolderKanban className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-[var(--color-text-primary)] group-hover:text-[var(--color-brand-accent)] transition-colors">
                        {project.name}
                      </h4>
                      <p className="text-xs text-[var(--color-text-tertiary)]">
                        {project.milestones?.filter(m => m.completed).length || 0} / {project.milestones?.length || 0} milestones completed
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-[var(--color-text-secondary)]">₹{project.budget?.toLocaleString()}</p>
                    <p className="text-[10px] text-[var(--color-text-tertiary)] mt-0.5">Updated {format(new Date(project.updatedAt), 'MMM d')}</p>
                  </div>
                </Link>
              ))}
              {(!company.projects || company.projects.filter(p => p.status === 'ACTIVE').length === 0) && (
                <p className="text-sm text-[var(--color-text-tertiary)] italic py-4 text-center">No active projects.</p>
              )}
            </div>
          </section>

          {/* Deals History */}
          <section className="bg-white p-6 rounded-2xl border border-[var(--color-border-default)] shadow-sm">
            <h3 className="font-semibold text-lg mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[var(--color-brand-accent)]" />
              Deals History
            </h3>
            <div className="overflow-hidden rounded-xl border border-[var(--color-border-default)]">
              <table className="w-full text-left text-sm">
                <thead className="bg-[var(--color-bg-subtle)] border-b border-[var(--color-border-default)]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Deal Title</th>
                    <th className="px-4 py-3 font-semibold">Stage</th>
                    <th className="px-4 py-3 font-semibold text-right">Value</th>
                    <th className="px-4 py-3 font-semibold text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border-default)]">
                  {company.deals?.map((deal) => (
                    <tr key={deal.id} className="hover:bg-[var(--color-bg-subtle)] transition-colors cursor-pointer" onClick={() => router.push(`/dashboard/deals?id=${deal.id}`)}>
                      <td className="px-4 py-4 font-medium text-[var(--color-text-primary)]">{deal.title}</td>
                      <td className="px-4 py-4">
                        <span className={cn(
                          "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider",
                          deal.stage === 'CLOSED_WON' ? "bg-green-100 text-green-700" :
                          deal.stage === 'CLOSED_LOST' ? "bg-red-100 text-red-700" :
                          "bg-blue-100 text-blue-700"
                        )}>
                          {deal.stage.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right font-semibold">₹{deal.value.toLocaleString()}</td>
                      <td className="px-4 py-4 text-right text-[var(--color-text-tertiary)] text-xs">
                        {format(new Date(deal.updatedAt), 'MMM d, yyyy')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(!company.deals || company.deals.length === 0) && (
                <p className="text-sm text-[var(--color-text-tertiary)] italic py-8 text-center bg-white">No deals found for this company.</p>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Edit Form Modal */}
      {showEditForm && (
        <div className="fixed inset-0 z-50 flex">
          <button
            className="flex-1 bg-black/40"
            onClick={() => setShowEditForm(false)}
            aria-label="Close edit form"
          />
          <div className="w-full max-w-md bg-white shadow-xl flex flex-col animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between p-6 border-b border-[var(--color-border-default)]">
              <h2 className="font-semibold text-[var(--color-text-primary)]">Edit company</h2>
              <button
                onClick={() => setShowEditForm(false)}
                className="text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 p-6 overflow-y-auto">
              <CompanyForm
                defaultValues={company as any}
                onSubmit={handleUpdate}
                onCancel={() => setShowEditForm(false)}
                isLoading={updateCompany.isPending}
                submitLabel="Update company"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
