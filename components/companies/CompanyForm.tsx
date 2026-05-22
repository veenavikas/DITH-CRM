'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { companySchema } from '@/lib/validations'
import type { CompanyInput } from '@/lib/validations'
import { cn } from '@/lib/utils'

interface CompanyFormProps {
  defaultValues?: Partial<CompanyInput>
  onSubmit: (data: CompanyInput) => void
  onCancel?: () => void
  isLoading?: boolean
  submitLabel?: string
}

const inputClass =
  'w-full px-3 py-2 text-sm border border-[var(--color-border-default)] rounded-lg bg-white text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)] transition-all'

const labelClass = 'block text-xs font-medium text-[var(--color-text-secondary)] mb-1'

export function CompanyForm({
  defaultValues,
  onSubmit,
  onCancel,
  isLoading = false,
  submitLabel = 'Save company',
}: CompanyFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CompanyInput>({
    resolver: zodResolver(companySchema) as any,
    defaultValues,
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="cf-name" className={labelClass}>Company name *</label>
        <input
          id="cf-name"
          {...register('name')}
          placeholder="Acme Corp"
          className={cn(inputClass, errors.name && 'border-red-400')}
        />
        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
      </div>

      <div>
        <label htmlFor="cf-website" className={labelClass}>Website</label>
        <input
          id="cf-website"
          {...register('website')}
          placeholder="https://acme.com"
          className={cn(inputClass, errors.website && 'border-red-400')}
        />
        {errors.website && <p className="text-xs text-red-500 mt-1">{errors.website.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="cf-industry" className={labelClass}>Industry</label>
          <input id="cf-industry" {...register('industry')} placeholder="Technology" className={inputClass} />
        </div>
        <div>
          <label htmlFor="cf-size" className={labelClass}>Size</label>
          <select id="cf-size" {...register('size')} className={inputClass}>
            <option value="">Select size...</option>
            <option value="1-10">1-10 employees</option>
            <option value="11-50">11-50 employees</option>
            <option value="51-200">51-200 employees</option>
            <option value="201-500">201-500 employees</option>
            <option value="501+">501+ employees</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="cf-city" className={labelClass}>City</label>
          <input id="cf-city" {...register('city')} placeholder="New York" className={inputClass} />
        </div>
        <div>
          <label htmlFor="cf-country" className={labelClass}>Country</label>
          <input id="cf-country" {...register('country')} placeholder="USA" className={inputClass} />
        </div>
      </div>

      <div>
        <label htmlFor="cf-revenue" className={labelClass}>Annual revenue (approx)</label>
        <input
          id="cf-revenue"
          type="number"
          {...register('annualRevenue', { valueAsNumber: true })}
          placeholder="1000000"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="cf-notes" className={labelClass}>Internal notes</label>
        <textarea
          id="cf-notes"
          {...register('notes')}
          rows={3}
          className={inputClass}
          placeholder="Key account details..."
        />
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
