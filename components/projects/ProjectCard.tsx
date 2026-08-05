'use client'

import Link from 'next/link'
import { FolderKanban, Calendar, Building2, CheckCircle2, Circle, ExternalLink } from 'lucide-react'
import type { Project } from '@/types'
import { PROJECT_STATUS_COLORS, PROJECT_TYPE_LABELS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import { toast } from 'sonner'

interface ProjectCardProps {
  project: Project
}

export function ProjectCard({ project }: ProjectCardProps) {
  const completedMilestones = project.milestones?.filter(m => m.completed).length || 0
  const totalMilestones = project.milestones?.length || 0
  const progress = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0

  return (
    <Link
      href={`/dashboard/projects/${project.id}`}
      className="group block bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-default)] p-5 hover:border-[var(--color-brand-accent)] hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600 shrink-0 group-hover:bg-[var(--color-brand-accent)] group-hover:text-white transition-colors">
            <FolderKanban className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-[var(--color-text-primary)] truncate group-hover:text-[var(--color-brand-accent)] transition-colors">
              {project.name}
            </h3>
            <div className="flex items-center gap-1.5 text-xs text-[var(--color-text-tertiary)]">
              <span className={cn('px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider text-[10px]', PROJECT_STATUS_COLORS[project.status])}>
                {project.status}
              </span>
              <span>•</span>
              <span>{PROJECT_TYPE_LABELS[project.type]}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {project.company && (
          <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
            <Building2 className="w-4 h-4 text-[var(--color-text-tertiary)]" />
            <span className="truncate">{project.company.name}</span>
          </div>
        )}

        {project.endDate && (
          <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
            <Calendar className="w-4 h-4 text-[var(--color-text-tertiary)]" />
            <span>Due {format(new Date(project.endDate), 'MMM d, yyyy')}</span>
          </div>
        )}

        <div className="pt-2">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-[var(--color-text-secondary)]">Milestones</span>
            <span className="text-[var(--color-text-tertiary)]">{completedMilestones}/{totalMilestones}</span>
          </div>
          <div className="h-1.5 w-full bg-[var(--color-bg-subtle)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--color-brand-accent)] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-[var(--color-border-default)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {project.owner?.image ? (
              <img
                src={project.owner.image}
                alt={project.owner.name || ''}
                className="w-6 h-6 rounded-full border-2 border-white"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-gray-500">
                {project.owner?.name?.[0] || 'U'}
              </div>
            )}
          </div>
          <span className="text-[10px] font-medium text-[var(--color-text-tertiary)] uppercase tracking-tight">
            Updated {format(new Date(project.updatedAt), 'MMM d')}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            const url = `${window.location.origin}/portal/${project.id}`
            navigator.clipboard.writeText(url)
            toast.success('Client Portal link copied to clipboard!')
          }}
          className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 hover:underline px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 transition-colors"
        >
          <ExternalLink className="w-3 h-3" /> Client Portal
        </button>
      </div>
    </Link>
  )
}
