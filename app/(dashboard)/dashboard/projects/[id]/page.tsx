'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Calendar,
  Building2,
  Settings,
  Trash2,
  ExternalLink,
  Plus,
  Clock,
  Briefcase,
  History,
  TrendingUp,
} from 'lucide-react'
import { useProject, useUpdateProject, useDeleteProject } from '@/hooks/useProjects'
import { ProjectForm } from '@/components/projects/ProjectForm'
import { MilestoneTimeline } from '@/components/projects/MilestoneTimeline'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { PROJECT_STATUS_COLORS, PROJECT_TYPE_LABELS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import type { ProjectInput } from '@/lib/validations'

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { data, isLoading } = useProject(id)
  const updateProject = useUpdateProject(id)
  const deleteProject = useDeleteProject()

  const [showEditForm, setShowEditForm] = useState(false)

  if (isLoading) return <PageLoader />
  if (!data?.success || !data.data) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <h2 className="text-xl font-semibold text-[var(--color-text-primary)]">Project not found</h2>
        <button
          onClick={() => router.push('/dashboard/projects')}
          className="mt-4 text-[var(--color-brand-accent)] hover:underline"
        >
          Back to projects
        </button>
      </div>
    )
  }

  const project = data.data

  const handleUpdate = async (formData: ProjectInput) => {
    const result = await updateProject.mutateAsync(formData)
    if (result.success) setShowEditForm(false)
  }

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this project?')) {
      await deleteProject.mutateAsync(id)
      router.push('/dashboard/projects')
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Breadcrumbs & Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowEditForm(true)}
            className="p-2 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] rounded-lg transition-all"
            title="Project settings"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button
            onClick={handleDelete}
            className="p-2 text-[var(--color-text-tertiary)] hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
            title="Delete project"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <select
              value={project.status}
              onChange={async (e) => {
                const nextStatus = e.target.value as any
                await updateProject.mutateAsync({ status: nextStatus })
              }}
              className={cn(
                'px-3 py-1 rounded-full font-bold uppercase tracking-wider text-xs border cursor-pointer focus:outline-none shadow-sm transition-all',
                PROJECT_STATUS_COLORS[project.status]
              )}
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="ON_HOLD">ON HOLD</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
            <span className="text-xs font-medium text-[var(--color-text-tertiary)] bg-[var(--color-bg-subtle)] px-2 py-0.5 rounded uppercase">
              {PROJECT_TYPE_LABELS[project.type]}
            </span>
          </div>
          <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">{project.name}</h1>
          <div className="flex flex-wrap items-center gap-6">
            {project.company && (
              <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                <Building2 className="w-4 h-4 text-[var(--color-text-tertiary)]" />
                <span className="font-medium">{project.company.name}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
              <Calendar className="w-4 h-4 text-[var(--color-text-tertiary)]" />
              <span>
                {project.startDate ? format(new Date(project.startDate), 'MMM d, yyyy') : 'No start'}
                {' — '}
                {project.endDate ? format(new Date(project.endDate), 'MMM d, yyyy') : 'No end'}
              </span>
            </div>
            {project.budget && (
              <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                <div className="w-4 h-4 text-[var(--color-text-tertiary)] flex items-center justify-center font-bold text-xs">₹</div>
                <span>{project.currency} {project.budget.toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-[var(--color-border-default)] shadow-sm">
          <div className="flex flex-col items-center pr-4 border-r border-[var(--color-border-default)]">
            <span className="text-xs text-[var(--color-text-tertiary)] uppercase font-semibold">Progress</span>
            <span className="text-xl font-bold text-[var(--color-brand-accent)]">
              {project.milestones?.length ? Math.round((project.milestones.filter(m => m.completed).length / project.milestones.length) * 100) : 0}%
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-[var(--color-text-tertiary)] uppercase font-semibold">Owner</span>
            <div className="flex items-center gap-2 mt-1">
              {project.owner?.image ? (
                <img src={project.owner.image} alt="" className="w-5 h-5 rounded-full" />
              ) : (
                <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center text-[8px] font-bold">
                  {project.owner?.name?.[0]}
                </div>
              )}
              <span className="text-xs font-medium">{project.owner?.name}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Description */}
          <section className="bg-white p-6 rounded-2xl border border-[var(--color-border-default)] shadow-sm">
            <h3 className="font-semibold text-lg mb-4">Description</h3>
            <p className="text-[var(--color-text-secondary)] leading-relaxed whitespace-pre-wrap">
              {project.description || 'No description provided.'}
            </p>
          </section>

          {/* Milestones */}
          <section className="bg-white p-6 rounded-2xl border border-[var(--color-border-default)] shadow-sm">
            <MilestoneTimeline projectId={id} milestones={project.milestones || []} />
          </section>

          {/* Activity Feed placeholder */}
          <section className="bg-white p-6 rounded-2xl border border-[var(--color-border-default)] shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-lg">Activity Feed</h3>
              <History className="w-5 h-5 text-[var(--color-text-tertiary)]" />
            </div>
            <div className="space-y-6">
              {project.activities?.length ? (
                project.activities.map((activity) => (
                  <div key={activity.id} className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-[var(--color-bg-subtle)] flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4 text-[var(--color-text-tertiary)]" />
                    </div>
                    <div>
                      <p className="text-sm text-[var(--color-text-primary)] font-medium">{activity.title}</p>
                      <p className="text-xs text-[var(--color-text-tertiary)] mt-1">
                        {format(new Date(activity.createdAt), 'MMM d, h:mm a')}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[var(--color-text-tertiary)] italic">No activities recorded yet.</p>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8">
          {/* Deals */}
          <section className="bg-white p-6 rounded-2xl border border-[var(--color-border-default)] shadow-sm">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[var(--color-brand-accent)]" />
              Associated Deals
            </h3>
            <div className="space-y-3">
              {project.deals?.length ? (
                project.deals.map((deal) => (
                  <div key={deal.id} className="p-3 rounded-xl border border-[var(--color-border-default)] hover:border-[var(--color-brand-accent)] transition-colors cursor-pointer">
                    <p className="text-sm font-medium truncate">{deal.title}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[10px] uppercase font-bold text-[var(--color-text-tertiary)]">{deal.stage}</span>
                      <span className="text-xs font-semibold text-[var(--color-text-secondary)]">{deal.currency} {deal.value.toLocaleString()}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[var(--color-text-tertiary)] italic">No deals linked to this project.</p>
              )}
            </div>
          </section>

          {/* Quick Info */}
          <section className="bg-white p-6 rounded-2xl border border-[var(--color-border-default)] shadow-sm">
            <h3 className="font-semibold mb-4">Details</h3>
            <div className="space-y-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-[var(--color-text-tertiary)]">Created</span>
                <p className="text-sm mt-0.5">{format(new Date(project.createdAt), 'MMMM d, yyyy')}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[var(--color-text-tertiary)]">Last Updated</span>
                <p className="text-sm mt-0.5">{format(new Date(project.updatedAt), 'MMMM d, yyyy')}</p>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Edit Form Modal */}
      {showEditForm && (
        <div className="fixed inset-0 z-50 flex">
          <button
            className="flex-1 bg-black/40"
            onClick={() => setShowEditForm(false)}
            aria-label="Close edit form"
          />
          <div className="w-full max-w-md bg-white shadow-xl flex flex-col animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between p-6 border-b border-[var(--color-border-default)]">
              <h2 className="font-semibold text-[var(--color-text-primary)]">Edit project</h2>
              <button
                onClick={() => setShowEditForm(false)}
                className="text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 p-6 overflow-y-auto">
              <ProjectForm
                defaultValues={{
                  ...project,
                  startDate: project.startDate ? format(new Date(project.startDate), 'yyyy-MM-dd') : '',
                  endDate: project.endDate ? format(new Date(project.endDate), 'yyyy-MM-dd') : '',
                } as any}
                onSubmit={handleUpdate}
                onCancel={() => setShowEditForm(false)}
                isLoading={updateProject.isPending}
                submitLabel="Update project"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
