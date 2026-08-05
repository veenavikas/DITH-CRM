'use client'

import { useState, useEffect } from 'react'
import { CheckSquare, Plus, Clock, Search, Filter, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { NewTaskModal } from '@/components/tasks/NewTaskModal'
import { cn } from '@/lib/utils'
import { formatDistanceToNow, format } from 'date-fns'

interface TaskItem {
  id: string
  title: string
  description?: string
  dueDate?: string
  completedAt?: string
  createdAt: string
  owner?: { name?: string }
  deal?: { id: string; title: string }
  contact?: { firstName: string; lastName: string }
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showNewModal, setShowNewModal] = useState(false)

  const loadTasks = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/tasks')
      const json = await res.json()
      if (json.success) {
        setTasks(json.data)
      }
    } catch {
      toast.error('Failed to load tasks')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadTasks()
  }, [])

  const handleToggleTask = async (id: string, currentlyCompleted: boolean) => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, completed: !currentlyCompleted }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success(!currentlyCompleted ? 'Task completed! 🎉' : 'Task reopened')
        setTasks(prev =>
          prev.map(t => (t.id === id ? { ...t, completedAt: !currentlyCompleted ? new Date().toISOString() : undefined } : t))
        )
      }
    } catch {
      toast.error('Failed to update task')
    }
  }

  const filteredTasks = tasks.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    (t.description && t.description.toLowerCase().includes(search.toLowerCase()))
  )

  const pendingTasks = filteredTasks.filter(t => !t.completedAt)
  const completedTasks = filteredTasks.filter(t => t.completedAt)

  return (
    <div className="h-full flex flex-col space-y-4 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)] tracking-tight">Task Center</h1>
          <p className="text-[var(--color-text-tertiary)] text-[13px] mt-0.5">Manage to-dos and automated workflow triggers</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-64 hidden sm:block">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-[13px] border border-[var(--color-border-default)] rounded-lg bg-white focus:outline-none focus:border-[var(--color-brand-accent)] transition-colors"
            />
          </div>
          <button
            onClick={() => setShowNewModal(true)}
            className="h-8 px-3 flex items-center gap-1.5 text-[13px] font-semibold rounded bg-[var(--color-brand-primary)] text-white hover:bg-slate-800 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> New Task
          </button>
        </div>
      </div>

      {isLoading ? (
        <PageLoader />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-0">
          
          {/* Pending Tasks Column */}
          <div className="bg-white rounded-xl border border-[var(--color-border-default)] shadow-sm flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[var(--color-border-default)] bg-[var(--color-bg-base)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-bold text-slate-900">Pending Tasks ({pendingTasks.length})</h3>
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {pendingTasks.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-500 opacity-60" />
                  <p className="text-xs font-medium">All tasks completed! Great job.</p>
                </div>
              ) : (
                pendingTasks.map((t) => (
                  <div key={t.id} className="p-3.5 rounded-xl border border-slate-200 bg-[var(--color-bg-surface)] hover:border-blue-400 transition-all flex items-start gap-3 group">
                    <input
                      type="checkbox"
                      checked={false}
                      onChange={() => handleToggleTask(t.id, false)}
                      className="mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {t.title}
                      </p>
                      {t.description && (
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed line-clamp-2">
                          {t.description}
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-3 text-[10px] text-slate-400 border-t border-slate-100 pt-2">
                        <span>Assigned: {t.owner?.name || 'Admin'}</span>
                        {t.dueDate && (
                          <span className="font-semibold text-amber-600 flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" /> Due {format(new Date(t.dueDate), 'MMM d')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Completed Tasks Column */}
          <div className="bg-white rounded-xl border border-[var(--color-border-default)] shadow-sm flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[var(--color-border-default)] bg-[var(--color-bg-base)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <h3 className="text-sm font-bold text-slate-900">Completed Tasks ({completedTasks.length})</h3>
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {completedTasks.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <p className="text-xs font-medium">No completed tasks yet.</p>
                </div>
              ) : (
                completedTasks.map((t) => (
                  <div key={t.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 flex items-start gap-3 opacity-75">
                    <input
                      type="checkbox"
                      checked={true}
                      onChange={() => handleToggleTask(t.id, true)}
                      className="mt-1 rounded border-slate-300 text-green-600 focus:ring-green-500 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-500 line-through">
                        {t.title}
                      </p>
                      {t.completedAt && (
                        <p className="text-[10px] text-green-600 mt-1 font-medium">
                          Completed {formatDistanceToNow(new Date(t.completedAt), { addSuffix: true })}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}

      {/* New Task Modal */}
      {showNewModal && (
        <NewTaskModal
          onClose={() => setShowNewModal(false)}
          onSuccess={loadTasks}
        />
      )}
    </div>
  )
}
