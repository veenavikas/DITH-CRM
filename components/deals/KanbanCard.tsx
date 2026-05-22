'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Deal } from '@/types'
import { DEAL_STAGE_COLORS, DEAL_STAGE_LABELS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { TrendingUp, Building2, Calendar, FolderKanban } from 'lucide-react'
import { format } from 'date-fns'
import Link from 'next/link'

interface KanbanCardProps {
  deal: Deal
}

export function KanbanCard({ deal }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: deal.id,
    data: {
      type: 'Deal',
      deal,
    },
  })

  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  }

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="opacity-30 bg-[var(--color-bg-surface)] rounded-xl border-2 border-[var(--color-brand-accent)] h-[120px] mb-3"
      />
    )
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="group bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-default)] p-3 mb-3 shadow-sm hover:border-[var(--color-brand-accent)] hover:shadow-md transition-all cursor-grab active:cursor-grabbing"
    >
      <div className="flex flex-col gap-2">
        <h4 className="text-sm font-semibold text-[var(--color-text-primary)] truncate group-hover:text-[var(--color-brand-accent)] transition-colors">
          {deal.title}
        </h4>
        
        <div className="flex items-center gap-2">
          <TrendingUp className="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
          <span className="text-sm font-medium text-[var(--color-text-secondary)]">
            {deal.currency} {deal.value.toLocaleString()}
          </span>
        </div>

        {deal.company && (
          <div className="flex items-center gap-1.5">
            <Building2 className="w-3 h-3 text-[var(--color-text-tertiary)]" />
            <span className="text-xs text-[var(--color-text-tertiary)] truncate">
              {deal.company.name}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={cn('text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider', DEAL_STAGE_COLORS[deal.stage])}>
              {DEAL_STAGE_LABELS[deal.stage]}
            </span>
            {deal.closeDate && (
              <div className="flex items-center gap-1 text-[10px] text-[var(--color-text-tertiary)] bg-[var(--color-bg-subtle)] px-1.5 py-0.5 rounded">
                <Calendar className="w-2.5 h-2.5" />
                <span>{format(new Date(deal.closeDate), 'MMM d')}</span>
              </div>
            )}
          </div>
          
          <div className="flex -space-x-1">
            {deal.owner?.image ? (
              <img src={deal.owner.image} alt="" className="w-5 h-5 rounded-full border border-white" />
            ) : (
              <div className="w-5 h-5 rounded-full bg-orange-100 border border-white flex items-center justify-center text-[8px] font-bold text-orange-600">
                {deal.owner?.name?.[0] ?? 'U'}
              </div>
            )}
          </div>
        </div>

        {deal.stage === 'CLOSED_WON' && !deal.projectId && (
          <div className="mt-3">
            <Link
              href={`/dashboard/projects/new?dealId=${deal.id}`}
              className="flex items-center justify-center gap-2 w-full py-1.5 bg-green-600 text-white text-[10px] font-bold rounded-lg hover:bg-green-700 transition-colors uppercase tracking-wider"
              onClick={(e) => e.stopPropagation()}
            >
              <FolderKanban className="w-3 h-3" />
              Launch Project
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
