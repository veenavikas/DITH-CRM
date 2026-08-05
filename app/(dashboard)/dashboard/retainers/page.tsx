'use client'

import { useState } from 'react'
import { useProjects } from '@/hooks/useProjects'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import {
  Calendar, AlertTriangle, CheckCircle2, TrendingUp,
  DollarSign, Building2, Clock, FolderKanban, ShieldAlert
} from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

export default function RetainersDashboardPage() {
  const { data, isLoading } = useProjects({ type: 'RETAINER' })
  const projects = data?.success ? (data.data as any[]) : []

  // Metrics
  const activeRetainers = projects.filter(p => p.status === 'ACTIVE')
  const totalMRR = activeRetainers.reduce((acc, p) => acc + (p.retainerAmount || 0), 0)
  const avgRetainer = activeRetainers.length ? totalMRR / activeRetainers.length : 0

  // Identify at-risk retainers (no activities or inactive status)
  const atRiskRetainers = activeRetainers.filter(p => {
    const activityCount = p._count?.activities || 0
    return activityCount === 0
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)] tracking-tight">
            Retainer & Agency Health
          </h1>
          <p className="text-sm text-[var(--color-text-tertiary)] mt-0.5">
            Monitor Monthly Recurring Revenue (MRR), billing cycles, and account health
          </p>
        </div>
        <Link
          href="/dashboard/projects"
          className="px-4 py-2 bg-[var(--color-brand-primary)] text-white text-sm font-semibold rounded-lg hover:bg-slate-800 transition-colors shadow-sm"
        >
          View All Projects
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-[var(--color-border-default)] shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Monthly MRR</span>
            <div className="w-8 h-8 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-[var(--color-text-primary)]">
            ₹{totalMRR.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-green-600 font-medium mt-1">
            Across {activeRetainers.length} active retainer client{activeRetainers.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[var(--color-border-default)] shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Average Retainer</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-[var(--color-text-primary)]">
            ₹{Math.round(avgRetainer).toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-[var(--color-text-tertiary)] mt-1">
            Per client monthly contract
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[var(--color-border-default)] shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">At-Risk Retainers</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-[var(--color-text-primary)]">
            {atRiskRetainers.length}
          </p>
          <p className="text-xs text-amber-600 font-medium mt-1">
            {atRiskRetainers.length === 0 ? 'All accounts actively engaged' : 'Accounts with zero recent activity'}
          </p>
        </div>
      </div>

      {isLoading ? (
        <PageLoader />
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-xl border border-dashed border-[var(--color-border-default)]">
          <FolderKanban className="w-10 h-10 text-[var(--color-text-tertiary)] mb-3" />
          <h3 className="text-base font-semibold text-[var(--color-text-primary)]">No Retainer Projects Found</h3>
          <p className="text-xs text-[var(--color-text-tertiary)] mt-1 max-w-sm text-center">
            Create a project with type &quot;Retainer&quot; and set a monthly retainer amount to start tracking MRR health.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Table: Active Retainers */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-[var(--color-border-default)] shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-[var(--color-border-default)] bg-[var(--color-bg-base)] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                Active Client Retainers ({projects.length})
              </h3>
              <span className="text-xs text-[var(--color-text-tertiary)]">Sorted by MRR</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left whitespace-nowrap">
                <thead className="bg-[var(--color-bg-base)] text-[11px] font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider border-b border-[var(--color-border-default)]">
                  <tr>
                    <th className="px-4 py-3">Project / Client</th>
                    <th className="px-4 py-3">Monthly Value</th>
                    <th className="px-4 py-3">Billing Day</th>
                    <th className="px-4 py-3">Account Health</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border-default)] text-sm">
                  {projects.map((project) => {
                    const activityCount = project._count?.activities || 0
                    const isHealthy = activityCount > 0
                    return (
                      <tr key={project.id} className="hover:bg-[var(--color-bg-base)] transition-colors">
                        <td className="px-4 py-3">
                          <Link href={`/dashboard/projects/${project.id}`} className="group">
                            <p className="font-semibold text-[var(--color-text-primary)] group-hover:text-[var(--color-brand-accent)] transition-colors">
                              {project.name}
                            </p>
                            <p className="text-xs text-[var(--color-text-tertiary)] flex items-center gap-1 mt-0.5">
                              <Building2 className="w-3 h-3" />
                              {project.company?.name || 'No company assigned'}
                            </p>
                          </Link>
                        </td>
                        <td className="px-4 py-3 font-bold text-[var(--color-text-primary)]">
                          ₹{(project.retainerAmount || 0).toLocaleString('en-IN')}<span className="text-xs font-normal text-[var(--color-text-tertiary)]">/mo</span>
                        </td>
                        <td className="px-4 py-3 text-xs text-[var(--color-text-secondary)]">
                          {project.retainerDay ? `Day ${project.retainerDay} of month` : 'Not set'}
                        </td>
                        <td className="px-4 py-3">
                          <span className={cn(
                            "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border",
                            isHealthy
                              ? "bg-green-50 text-green-700 border-green-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          )}>
                            {isHealthy ? <CheckCircle2 className="w-3 h-3 text-green-600" /> : <ShieldAlert className="w-3 h-3 text-amber-600" />}
                            {isHealthy ? 'Healthy' : 'Needs Engagement'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Sidebar: Monthly Invoice Schedule */}
          <div className="bg-white rounded-xl border border-[var(--color-border-default)] shadow-sm p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                Billing Cycle Calendar
              </h3>
            </div>
            <p className="text-xs text-[var(--color-text-tertiary)]">
              Scheduled monthly invoicing dates based on retainer contracts:
            </p>

            <div className="space-y-3">
              {projects
                .filter(p => p.retainerDay)
                .sort((a, b) => (a.retainerDay || 0) - (b.retainerDay || 0))
                .map((project) => (
                  <div key={project.id} className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-bg-base)] border border-[var(--color-border-default)]">
                    <div>
                      <p className="text-xs font-bold text-[var(--color-text-primary)]">{project.name}</p>
                      <p className="text-[11px] text-[var(--color-text-tertiary)]">{project.company?.name}</p>
                    </div>
                    <div className="text-right">
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded font-bold text-xs">
                        Day {project.retainerDay}
                      </span>
                      <p className="text-[11px] text-slate-500 mt-1 font-semibold">₹{(project.retainerAmount || 0).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                ))}
              {projects.filter(p => p.retainerDay).length === 0 && (
                <p className="text-xs text-slate-400 py-4 text-center">No retainer days set yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
