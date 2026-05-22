'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { projectSchema } from '@/lib/validations'
import type { z } from 'zod'
import { useCompanies } from '@/hooks/useCompanies'
import { PROJECT_TYPE_LABELS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { ProjectInput } from '@/lib/validations'

interface ProjectFormProps {
  defaultValues?: Partial<ProjectInput>
  onSubmit: (data: ProjectInput) => void
  onCancel?: () => void
  isLoading?: boolean
  submitLabel?: string
}

const inputClass =
  'w-full px-3 py-2 text-sm border border-[var(--color-border-default)] rounded-lg bg-white text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)] transition-all'

const labelClass = 'block text-xs font-medium text-[var(--color-text-secondary)] mb-1'

export function ProjectForm({
  defaultValues,
  onSubmit,
  onCancel,
  isLoading = false,
  submitLabel = 'Save project',
}: ProjectFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProjectInput>({
    resolver: zodResolver(projectSchema) as any,
    defaultValues: {
      status: 'ACTIVE',
      type: 'ONE_TIME',
      currency: 'INR',
      ...defaultValues,
    } as any,
  })

  const { data: companiesData } = useCompanies()
  const companies = companiesData?.success ? companiesData.data : []

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="pf-name" className={labelClass}>Project name *</label>
        <input
          id="pf-name"
          {...register('name')}
          placeholder="Q3 Marketing Strategy"
          className={cn(inputClass, errors.name && 'border-red-400')}
        />
        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
      </div>

      <div>
        <label htmlFor="pf-description" className={labelClass}>Description</label>
        <textarea
          id="pf-description"
          {...register('description')}
          rows={3}
          className={inputClass}
          placeholder="Brief overview of project goals..."
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="pf-status" className={labelClass}>Status</label>
          <select id="pf-status" {...register('status')} className={inputClass}>
            <option value="ACTIVE">Active</option>
            <option value="ON_HOLD">On Hold</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
        <div>
          <label htmlFor="pf-type" className={labelClass}>Type</label>
          <select id="pf-type" {...register('type')} className={inputClass}>
            {Object.entries(PROJECT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="pf-startDate" className={labelClass}>Start date</label>
          <input id="pf-startDate" type="date" {...register('startDate')} className={inputClass} />
        </div>
        <div>
          <label htmlFor="pf-endDate" className={labelClass}>Target end date</label>
          <input id="pf-endDate" type="date" {...register('endDate')} className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="pf-budget" className={labelClass}>Budget</label>
          <input id="pf-budget" type="number" {...register('budget')} className={inputClass} />
        </div>
        <div>
          <label htmlFor="pf-company" className={labelClass}>Company</label>
          <select id="pf-company" {...register('companyId')} className={inputClass}>
            <option value="">No company</option>
            {companies.map((c: any) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--color-border-default)]">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] rounded-lg transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium bg-[var(--color-brand-accent)] text-white rounded-lg hover:bg-[var(--color-brand-accent-hover)] transition-colors disabled:opacity-60"
        >
          {isLoading ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
