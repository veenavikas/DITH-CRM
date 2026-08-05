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
        className="opacity-30 bg-[var(--color-bg-surface)] rounded-md border-2 border-[var(--color-brand-accent)] h-[90px] mb-2"
      />
    )
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="group bg-[var(--color-bg-surface)] rounded-md border border-[var(--color-border-default)] p-2.5 mb-2 shadow-sm hover:border-[var(--color-brand-accent)] hover:shadow transition-all cursor-grab active:cursor-grabbing"
    >
      <div className="flex flex-col gap-1.5">
        <h4 className="text-[12px] font-semibold text-[var(--color-text-primary)] truncate group-hover:text-[var(--color-brand-accent)] transition-colors leading-tight">
          {deal.title}
        </h4>
        
        <div className="flex items-center gap-1.5">
          <TrendingUp className="w-3 h-3 text-[var(--color-text-tertiary)]" />
          <span className="text-[11px] font-medium text-[var(--color-text-secondary)]">
            {deal.currency} {deal.value.toLocaleString()}
          </span>
        </div>

        {deal.company && (
          <div className="flex items-center gap-1.5">
            <Building2 className="w-3 h-3 text-[var(--color-text-tertiary)]" />
            <span className="text-[10px] text-[var(--color-text-tertiary)] truncate">
              {deal.company.name}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between mt-1 pt-1 border-t border-[var(--color-border-default)]">
          <div className="flex items-center gap-1 flex-wrap">
            <span className={cn('text-[9px] font-bold px-1 py-0.5 rounded uppercase tracking-wider', DEAL_STAGE_COLORS[deal.stage])}>
              {DEAL_STAGE_LABELS[deal.stage]}
            </span>
            {deal.closeDate && (
              <div className="flex items-center gap-1 text-[9px] text-[var(--color-text-tertiary)] bg-[var(--color-bg-subtle)] px-1 py-0.5 rounded border border-[var(--color-border-default)]">
                <Calendar className="w-2 h-2" />
                <span>{format(new Date(deal.closeDate), 'MMM d')}</span>
              </div>
            )}
          </div>
          
          <div className="flex -space-x-1">
            {deal.owner?.image ? (
              <img src={deal.owner.image} alt="" className="w-4 h-4 rounded-full border border-white" />
            ) : (
              <div className="w-4 h-4 rounded-full bg-blue-100 border border-white flex items-center justify-center text-[7px] font-bold text-blue-700">
                {deal.owner?.name?.[0] ?? 'U'}
              </div>
            )}
          </div>
        </div>

        {deal.stage === 'CLOSED_WON' && !deal.projectId && (
          <div className="mt-1.5">
            <Link
              href={`/dashboard/projects/new?dealId=${deal.id}`}
              className="flex items-center justify-center gap-1.5 w-full py-1 bg-green-600 text-white text-[9px] font-bold rounded hover:bg-green-700 transition-colors uppercase tracking-wider"
              onClick={(e) => e.stopPropagation()}
            >
              <FolderKanban className="w-2.5 h-2.5" />
              Launch Project
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
