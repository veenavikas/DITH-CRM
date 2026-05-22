'use client'

import { useState } from 'react'
import { Plus, Search, Filter, FolderKanban } from 'lucide-react'
import { useProjects, useCreateProject } from '@/hooks/useProjects'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { ProjectForm } from '@/components/projects/ProjectForm'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import type { ProjectInput } from '@/lib/validations'

export default function ProjectsPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const { data, isLoading } = useProjects({ search, status })
  const createProject = useCreateProject()
  const [showForm, setShowForm] = useState(false)

  const projects = data?.success ? data.data : []

  const onSubmit = async (formData: ProjectInput) => {
    const result = await createProject.mutateAsync(formData)
    if (result.success) setShowForm(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-text-primary)]">Projects</h1>
          <p className="text-sm text-[var(--color-text-tertiary)] mt-0.5">
            Track agency delivery and milestones
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[var(--color-brand-accent)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-brand-accent-hover)] transition-colors"
        >
          <Plus className="w-4 h-4" />
          New project
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-tertiary)]" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)] transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-tertiary)]" />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="pl-10 pr-8 py-2 bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)] appearance-none transition-all cursor-pointer"
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="ON_HOLD">On Hold</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <PageLoader />
      ) : projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 bg-[var(--color-bg-surface)] rounded-2xl border border-dashed border-[var(--color-border-default)]">
          <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-400 mb-4">
            <FolderKanban className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">No projects found</h3>
          <p className="text-[var(--color-text-tertiary)] text-sm max-w-xs text-center mt-1">
            {search || status ? 'Try adjusting your filters.' : 'Start your first agency project to track progress.'}
          </p>
          {!search && !status && (
            <button
              onClick={() => setShowForm(true)}
              className="mt-6 px-4 py-2 bg-[var(--color-brand-accent)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-brand-accent-hover)] transition-colors"
            >
              Add first project
            </button>
          )}
        </div>
      )}

      {/* Slide-over form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex">
          <button
            className="flex-1 bg-black/40"
            onClick={() => setShowForm(false)}
            aria-label="Close form"
          />
          <div className="w-full max-w-md bg-white shadow-xl flex flex-col animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between p-6 border-b border-[var(--color-border-default)]">
              <h2 className="font-semibold text-[var(--color-text-primary)]">New project</h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 p-6 overflow-y-auto">
              <ProjectForm
                onSubmit={onSubmit}
                onCancel={() => setShowForm(false)}
                isLoading={createProject.isPending}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
