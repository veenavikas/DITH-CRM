'use client'

import { useState } from 'react'
import { CheckCircle2, Circle, Plus, Trash2, Calendar } from 'lucide-react'
import { useCreateMilestone, useUpdateMilestone, useDeleteMilestone } from '@/hooks/useMilestones'
import type { Milestone } from '@/types'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

interface MilestoneTimelineProps {
  projectId: string
  milestones: Milestone[]
}

export function MilestoneTimeline({ projectId, milestones }: MilestoneTimelineProps) {
  const [newTitle, setNewTitle] = useState('')
  const [newDueDate, setNewDueDate] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  const createMilestone = useCreateMilestone()
  const updateMilestone = useUpdateMilestone(projectId)
  const deleteMilestone = useDeleteMilestone(projectId)

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    await createMilestone.mutateAsync({
      title: newTitle,
      dueDate: newDueDate || null,
      projectId,
      completed: false
    })
    setNewTitle('')
    setNewDueDate('')
    setIsAdding(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-[var(--color-text-primary)]">Project Milestones</h3>
        <button
          onClick={() => setIsAdding(true)}
          className="text-xs font-medium text-[var(--color-brand-accent)] hover:underline flex items-center gap-1"
        >
          <Plus className="w-3 h-3" />
          Add milestone
        </button>
      </div>

      <div className="relative pl-8 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-[var(--color-border-default)]">
        {milestones.length === 0 && !isAdding && (
          <p className="text-sm text-[var(--color-text-tertiary)] italic pl-2">No milestones defined yet.</p>
        )}

        {milestones.map((milestone) => (
          <div key={milestone.id} className="relative flex items-start justify-between group">
            <button
              onClick={() => updateMilestone.mutate({ id: milestone.id, completed: !milestone.completed })}
              className={cn(
                "absolute -left-[29px] top-0.5 w-6 h-6 rounded-full flex items-center justify-center bg-white border transition-colors",
                milestone.completed 
                  ? "border-green-500 text-green-500" 
                  : "border-[var(--color-border-default)] text-[var(--color-text-tertiary)] hover:border-[var(--color-brand-accent)]"
              )}
            >
              {milestone.completed ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
            </button>
            
            <div className="flex-1 min-w-0 pr-4">
              <h4 className={cn(
                "text-sm font-medium transition-colors",
                milestone.completed ? "text-[var(--color-text-tertiary)] line-through" : "text-[var(--color-text-primary)]"
              )}>
                {milestone.title}
              </h4>
              {milestone.dueDate && (
                <div className="flex items-center gap-1.5 mt-1 text-xs text-[var(--color-text-tertiary)]">
                  <Calendar className="w-3 h-3" />
                  <span>{format(new Date(milestone.dueDate), 'MMM d, yyyy')}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => deleteMilestone.mutate(milestone.id)}
              className="opacity-0 group-hover:opacity-100 p-1 text-[var(--color-text-tertiary)] hover:text-red-500 transition-all"
              aria-label="Delete milestone"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}

        {isAdding && (
          <div className="relative pl-2">
            <div className="absolute -left-[31px] top-1.5 w-6 h-6 rounded-full bg-white border-2 border-[var(--color-brand-accent)] flex items-center justify-center">
              <div className="w-2 h-2 bg-[var(--color-brand-accent)] rounded-full animate-pulse" />
            </div>
            <form onSubmit={handleAdd} className="bg-[var(--color-bg-subtle)] p-4 rounded-xl border border-[var(--color-border-default)] space-y-3">
              <input
                autoFocus
                placeholder="Milestone title..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-white border border-[var(--color-border-default)] rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)]"
              />
              <div className="flex items-center gap-3">
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="flex-1 bg-white border border-[var(--color-border-default)] rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)]"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAdding(false)}
                    className="px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:bg-white rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!newTitle.trim() || createMilestone.isPending}
                    className="px-3 py-1.5 text-xs font-medium bg-[var(--color-brand-accent)] text-white rounded-lg hover:bg-[var(--color-brand-accent-hover)] transition-colors disabled:opacity-60"
                  >
                    Add
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
