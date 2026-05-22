'use client'

import Link from 'next/link'
import { Building2, Mail, Phone, TrendingUp } from 'lucide-react'
import type { Contact } from '@/types'
import { LEAD_STATUS_LABELS, LEAD_STATUS_COLORS } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface ContactCardProps {
  contact: Contact
}

function LeadScoreBadge({ score }: { score: number | null }) {
  if (score === null) return null
  const color =
    score >= 70
      ? 'bg-green-100 text-green-700'
      : score >= 30
      ? 'bg-amber-100 text-amber-700'
      : 'bg-red-100 text-red-700'
  return (
    <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full', color)}>
      {score}
    </span>
  )
}

export function ContactCard({ contact }: ContactCardProps) {
  const initials = `${contact.firstName[0]}${contact.lastName[0]}`.toUpperCase()

  return (
    <Link
      href={`/dashboard/contacts/${contact.id}`}
      className="group block bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-default)] p-4 hover:border-[var(--color-brand-accent)] hover:shadow-[var(--shadow-md)] transition-all"
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-semibold text-sm shrink-0">
          {contact.avatar ? (
            <img src={contact.avatar} alt={initials} className="w-full h-full rounded-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold text-[var(--color-text-primary)] truncate text-sm group-hover:text-[var(--color-brand-accent)] transition-colors">
              {contact.firstName} {contact.lastName}
            </p>
            <LeadScoreBadge score={contact.leadScore} />
          </div>
          <p className="text-xs text-[var(--color-text-tertiary)] truncate">
            {contact.title ?? '—'}
          </p>
        </div>
      </div>

      {/* Company */}
      {contact.company && (
        <div className="flex items-center gap-1.5 mt-3">
          <Building2 className="w-3 h-3 text-[var(--color-text-tertiary)] shrink-0" />
          <span className="text-xs text-[var(--color-text-secondary)] truncate">{contact.company.name}</span>
        </div>
      )}

      {/* Contact info */}
      <div className="mt-2 space-y-1">
        {contact.email && (
          <div className="flex items-center gap-1.5">
            <Mail className="w-3 h-3 text-[var(--color-text-tertiary)] shrink-0" />
            <span className="text-xs text-[var(--color-text-secondary)] truncate">{contact.email}</span>
          </div>
        )}
        {contact.phone && (
          <div className="flex items-center gap-1.5">
            <Phone className="w-3 h-3 text-[var(--color-text-tertiary)] shrink-0" />
            <span className="text-xs text-[var(--color-text-secondary)]">{contact.phone}</span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-3 pt-3 border-t border-[var(--color-border-default)] flex items-center justify-between">
        <span
          className={cn(
            'text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide',
            LEAD_STATUS_COLORS[contact.leadStatus]
          )}
        >
          {LEAD_STATUS_LABELS[contact.leadStatus]}
        </span>
        {contact._count && contact._count.deals > 0 && (
          <div className="flex items-center gap-1 text-xs text-[var(--color-text-tertiary)]">
            <TrendingUp className="w-3 h-3" />
            <span>{contact._count.deals} deal{contact._count.deals !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      {/* Tags */}
      {contact.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {contact.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-[10px] px-1.5 py-0.5 bg-[var(--color-bg-subtle)] text-[var(--color-text-tertiary)] rounded"
            >
              {tag}
            </span>
          ))}
          {contact.tags.length > 3 && (
            <span className="text-[10px] px-1.5 py-0.5 text-[var(--color-text-tertiary)]">
              +{contact.tags.length - 3}
            </span>
          )}
        </div>
      )}
    </Link>
  )
}
