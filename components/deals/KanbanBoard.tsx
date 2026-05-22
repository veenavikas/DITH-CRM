'use client'

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { useState, useMemo } from 'react'
import { createPortal } from 'react-dom'
import type { Deal, DealStage } from '@/types'
import { KanbanColumn } from './KanbanColumn'
import { KanbanCard } from './KanbanCard'
import { useUpdateDeal } from '@/hooks/useDeals'

const STAGES: DealStage[] = [
  'LEAD',
  'DISCOVERY',
  'PROPOSAL',
  'NEGOTIATION',
  'CLOSED_WON',
  'CLOSED_LOST',
]

interface KanbanBoardProps {
  initialDeals: Deal[]
  onAddDeal?: (stage: DealStage) => void
}

export function KanbanBoard({ initialDeals, onAddDeal }: KanbanBoardProps) {
  const [deals, setDeals] = useState<Deal[]>(initialDeals)
  const [activeDeal, setActiveDeal] = useState<Deal | null>(null)
  const updateDeal = useUpdateDeal()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  )

  const dealsByStage = useMemo(() => {
    const grouped: Record<DealStage, Deal[]> = {
      LEAD: [],
      DISCOVERY: [],
      PROPOSAL: [],
      NEGOTIATION: [],
      CLOSED_WON: [],
      CLOSED_LOST: [],
    }
    deals.forEach((deal) => {
      grouped[deal.stage].push(deal)
    })
    return grouped
  }, [deals])

  function onDragStart(event: DragStartEvent) {
    if (event.active.data.current?.type === 'Deal') {
      setActiveDeal(event.active.data.current.deal)
    }
  }

  function onDragOver(event: DragOverEvent) {
    const { active, over } = event
    if (!over) return

    const activeId = active.id
    const overId = over.id

    if (activeId === overId) return

    const isActiveADeal = active.data.current?.type === 'Deal'
    const isOverADeal = over.data.current?.type === 'Deal'
    const isOverAColumn = over.data.current?.type === 'Column'

    if (!isActiveADeal) return

    // Dropping a Deal over another Deal
    if (isActiveADeal && isOverADeal) {
      setDeals((prev) => {
        const activeIndex = prev.findIndex((d) => d.id === activeId)
        const overIndex = prev.findIndex((d) => d.id === overId)

        if (prev[activeIndex].stage !== prev[overIndex].stage) {
          prev[activeIndex].stage = prev[overIndex].stage
          return arrayMove(prev, activeIndex, overIndex - 1)
        }

        return arrayMove(prev, activeIndex, overIndex)
      })
    }

    // Dropping a Deal over a Column
    if (isActiveADeal && isOverAColumn) {
      setDeals((prev) => {
        const activeIndex = prev.findIndex((d) => d.id === activeId)
        prev[activeIndex].stage = over.data.current?.stage
        return arrayMove(prev, activeIndex, activeIndex)
      })
    }
  }

  async function onDragEnd(event: DragEndEvent) {
    setActiveDeal(null)
    const { active, over } = event
    if (!over) return

    const activeId = active.id
    const activeDealData = active.data.current?.deal as Deal
    const overStage = over.data.current?.stage || (over.data.current?.deal as Deal)?.stage

    if (activeDealData.stage !== overStage) {
      // API Update
      updateDeal.mutate({
        id: activeId as string,
        data: { stage: overStage },
      })
    }
  }

  return (
    <div className="flex h-full overflow-x-auto gap-4 pb-4 scrollbar-hide">
      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
      >
        <div className="flex gap-4 items-start">
          {STAGES.map((stage) => (
            <KanbanColumn
              key={stage}
              stage={stage}
              deals={dealsByStage[stage]}
              onAddClick={onAddDeal}
            />
          ))}
        </div>

        {typeof document !== 'undefined' &&
          createPortal(
            <DragOverlay
              dropAnimation={{
                sideEffects: defaultDropAnimationSideEffects({
                  styles: {
                    active: {
                      opacity: '0.5',
                    },
                  },
                }),
              }}
            >
              {activeDeal ? <KanbanCard deal={activeDeal} /> : null}
            </DragOverlay>,
            document.body
          )}
      </DndContext>
    </div>
  )
}
