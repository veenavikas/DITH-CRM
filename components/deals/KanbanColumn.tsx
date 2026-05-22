'use client'

import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { Deal, DealStage } from '@/types'
import { DEAL_STAGE_LABELS } from '@/lib/constants'
import { KanbanCard } from './KanbanCard'
import { MoreHorizontal, Plus } from 'lucide-react'

interface KanbanColumnProps {
  stage: DealStage
  deals: Deal[]
  onAddClick?: (stage: DealStage) => void
}

export function KanbanColumn({ stage, deals, onAddClick }: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({
    id: stage,
    data: {
      type: 'Column',
      stage,
    },
  })

  const totalValue = deals.reduce((acc, deal) => acc + (deal.value || 0), 0)
  const currency = deals[0]?.currency || 'INR'

  return (
    <div className="flex flex-col w-[300px] shrink-0 bg-[var(--color-bg-base)] rounded-xl max-h-full">
      {/* Column Header */}
      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
            {DEAL_STAGE_LABELS[stage]}
          </h3>
          <span className="text-xs font-medium text-[var(--color-text-tertiary)] bg-white px-2 py-0.5 rounded-full border border-[var(--color-border-default)]">
            {deals.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => onAddClick?.(stage)}
            className="p-1.5 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-white rounded-lg transition-all"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button className="p-1.5 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-white rounded-lg transition-all">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="px-3 pb-2 flex items-center justify-between">
        <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider">
          Total Value
        </span>
        <span className="text-xs font-bold text-[var(--color-text-secondary)]">
          {currency} {totalValue.toLocaleString()}
        </span>
      </div>

      {/* Column Content */}
      <div
        ref={setNodeRef}
        className="flex-1 p-2 overflow-y-auto min-h-[150px]"
      >
        <SortableContext
          items={deals.map((d) => d.id)}
          strategy={verticalListSortingStrategy}
        >
          {deals.map((deal) => (
            <KanbanCard key={deal.id} deal={deal} />
          ))}
        </SortableContext>
      </div>
    </div>
  )
}
