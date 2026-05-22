'use client'

import Link from 'next/link'
import { Building2, Globe, Users, TrendingUp, FolderKanban } from 'lucide-react'
import type { Company } from '@/types'

interface CompanyCardProps {
  company: Company
}

export function CompanyCard({ company }: CompanyCardProps) {
  return (
    <Link
      href={`/dashboard/companies/${company.id}`}
      className="group block bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-default)] p-5 hover:border-[var(--color-brand-accent)] hover:shadow-md transition-all"
    >
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 rounded-lg bg-[var(--color-bg-subtle)] border border-[var(--color-border-default)] flex items-center justify-center text-[var(--color-text-tertiary)] group-hover:bg-[var(--color-brand-accent)] group-hover:text-white transition-colors">
          {company.logo ? (
            <img src={company.logo} alt="" className="w-full h-full rounded-lg object-cover" />
          ) : (
            <Building2 className="w-6 h-6" />
          )}
        </div>
        <div className="min-w-0">
          <h3 className="font-semibold text-[var(--color-text-primary)] truncate group-hover:text-[var(--color-brand-accent)] transition-colors">
            {company.name}
          </h3>
          {company.website && (
            <div className="flex items-center gap-1 text-xs text-[var(--color-text-tertiary)] mt-0.5">
              <Globe className="w-3 h-3" />
              <span className="truncate">{company.website.replace(/^https?:\/\//, '')}</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 py-3 border-y border-[var(--color-border-default)]">
        <div className="text-center">
          <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider">Contacts</p>
          <div className="flex items-center justify-center gap-1 mt-1 text-[var(--color-text-secondary)]">
            <Users className="w-3 h-3" />
            <span className="text-xs font-semibold">{company._count?.contacts || 0}</span>
          </div>
        </div>
        <div className="text-center border-x border-[var(--color-border-default)]">
          <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider">Deals</p>
          <div className="flex items-center justify-center gap-1 mt-1 text-[var(--color-text-secondary)]">
            <TrendingUp className="w-3 h-3" />
            <span className="text-xs font-semibold">{company._count?.deals || 0}</span>
          </div>
        </div>
        <div className="text-center">
          <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider">Projects</p>
          <div className="flex items-center justify-center gap-1 mt-1 text-[var(--color-text-secondary)]">
            <FolderKanban className="w-3 h-3" />
            <span className="text-xs font-semibold">{company._count?.projects || 0}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-[10px] px-2 py-0.5 bg-[var(--color-bg-subtle)] text-[var(--color-text-tertiary)] rounded font-medium">
          {company.industry || 'General'}
        </span>
        <span className="text-[10px] text-[var(--color-text-tertiary)] italic">
          {company.city}, {company.country}
        </span>
      </div>
    </Link>
  )
}
