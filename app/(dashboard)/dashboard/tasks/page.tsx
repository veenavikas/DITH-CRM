'use client'

import { useState } from 'react'
import { CheckSquare, Plus, Clock, Search, MoreHorizontal, Filter, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const MOCK_TASKS = [
  { id: '1', title: 'Prepare Q3 Sales Report for Acme', assignee: 'Admin User', due: 'Today', priority: 'High', status: 'Pending', deal: 'Acme Renewal' },
  { id: '2', title: 'Follow up with Initech on pricing', assignee: 'Jane Smith', due: 'Tomorrow', priority: 'Medium', status: 'Pending', deal: 'Initech Expansion' },
  { id: '3', title: 'Draft NDA for Umbrella Corp', assignee: 'Legal Team', due: 'Next Week', priority: 'Low', status: 'Pending', deal: 'Umbrella Initial' },
  { id: '4', title: 'Review Globex proposal', assignee: 'Admin User', due: 'Yesterday', priority: 'High', status: 'In Progress', deal: 'Globex Enterprise' },
  { id: '5', title: 'Send welcome email to Massive Dynamic', assignee: 'Admin User', due: 'Last Week', priority: 'Medium', status: 'Completed', deal: 'Massive Dynamic' },
]

export default function TasksPage() {
  const [tasks, setTasks] = useState(MOCK_TASKS)

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-text-primary)] tracking-tight">Tasks</h1>
          <p className="text-[var(--color-text-secondary)] text-[13px] mt-0.5">Track your to-dos and team assignments.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-64 hidden sm:block">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
            <input type="text" placeholder="Search tasks..." className="w-full pl-8 pr-3 py-1.5 text-[13px] border border-[var(--color-border-default)] rounded bg-white focus:outline-none focus:border-[var(--color-brand-accent)] transition-colors" />
          </div>
          <button 
            onClick={() => toast('Filters opened (Mock)')}
            className="h-8 px-3 flex items-center gap-1.5 text-[13px] font-medium rounded border border-[var(--color-border-default)] bg-white text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors shadow-sm"
          >
            <Filter className="w-3.5 h-3.5" /> Filter
          </button>
          <button 
            onClick={() => toast('New Task modal opened (Mock)')}
            className="h-8 px-3 flex items-center gap-1.5 text-[13px] font-medium rounded bg-[var(--color-brand-primary)] text-white hover:bg-slate-800 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> New Task
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto">
        <div className="flex gap-4 min-w-[900px] h-full pb-4">
          
          {/* Pending Column */}
          <TaskColumn title="Pending" tasks={tasks.filter(t => t.status === 'Pending')} />
          
          {/* In Progress Column */}
          <TaskColumn title="In Progress" tasks={tasks.filter(t => t.status === 'In Progress')} />
          
          {/* Completed Column */}
          <TaskColumn title="Completed" tasks={tasks.filter(t => t.status === 'Completed')} />

        </div>
      </div>
    </div>
  )
}

function TaskColumn({ title, tasks }: { title: string, tasks: typeof MOCK_TASKS }) {
  return (
    <div className="flex-1 flex flex-col bg-[var(--color-bg-base)] rounded-xl border border-[var(--color-border-default)] overflow-hidden max-w-[400px]">
      <div className="p-3 flex items-center justify-between border-b border-[var(--color-border-default)] bg-white shrink-0">
        <div className="flex items-center gap-2">
          <h3 className="text-[13px] font-semibold text-[var(--color-text-primary)]">
            {title}
          </h3>
          <span className="text-[11px] font-medium text-[var(--color-text-tertiary)] bg-[var(--color-bg-subtle)] px-2 py-0.5 rounded-full border border-[var(--color-border-default)]">
            {tasks.length}
          </span>
        </div>
        <button className="p-1 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 p-2.5 overflow-y-auto space-y-2.5">
        {tasks.map(task => (
          <div key={task.id} className="group bg-white p-3 rounded-md border border-[var(--color-border-default)] shadow-sm hover:border-[var(--color-brand-accent)] transition-all cursor-grab active:cursor-grabbing">
            <div className="flex justify-between items-start gap-2 mb-2">
              <div className="flex items-start gap-2">
                <input 
                  type="checkbox" 
                  checked={task.status === 'Completed'}
                  readOnly
                  className="mt-0.5 rounded border-[var(--color-border-default)] text-[var(--color-brand-accent)] focus:ring-[var(--color-brand-accent)]" 
                />
                <div>
                  <p className={cn(
                    "text-[12px] font-semibold leading-snug group-hover:text-[var(--color-brand-accent)] transition-colors",
                    task.status === 'Completed' ? "text-[var(--color-text-tertiary)] line-through" : "text-[var(--color-text-primary)]"
                  )}>
                    {task.title}
                  </p>
                  <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5">{task.deal}</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--color-border-default)]">
              <div className="flex items-center gap-2">
                <span className={cn(
                  "text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider",
                  task.priority === 'High' ? "bg-red-50 text-red-700 border border-red-100" :
                  task.priority === 'Medium' ? "bg-amber-50 text-amber-700 border border-amber-100" :
                  "bg-slate-50 text-slate-700 border border-slate-200"
                )}>
                  {task.priority}
                </span>
                <span className="text-[10px] text-[var(--color-text-tertiary)] truncate max-w-[80px]">
                  {task.assignee}
                </span>
              </div>
              
              <div className={cn(
                "flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded border",
                task.due.includes('Yesterday') || task.due.includes('Last') 
                  ? "text-red-700 bg-red-50 border-red-200"
                  : "text-[var(--color-text-tertiary)] bg-[var(--color-bg-subtle)] border-[var(--color-border-default)]"
              )}>
                {task.due.includes('Yesterday') || task.due.includes('Last') ? <AlertCircle className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}
                {task.due}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
