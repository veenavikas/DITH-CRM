'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { dealSchema } from '@/lib/validations'
import { DEAL_STAGE_LABELS, DEAL_PROBABILITY } from '@/lib/constants'
import { useContacts } from '@/hooks/useContacts'
import { useCompanies } from '@/hooks/useCompanies'
import { cn } from '@/lib/utils'
import type { DealInput } from '@/lib/validations'

interface DealFormProps {
  defaultValues?: Partial<DealInput>
  onSubmit: (data: DealInput) => void
  onCancel?: () => void
  isLoading?: boolean
  submitLabel?: string
}

const inputClass =
  'w-full px-3 py-2 text-sm border border-[var(--color-border-default)] rounded-lg bg-white text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)] transition-all'

const labelClass = 'block text-xs font-medium text-[var(--color-text-secondary)] mb-1'

export function DealForm({
  defaultValues,
  onSubmit,
  onCancel,
  isLoading = false,
  submitLabel = 'Save deal',
}: DealFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<DealInput>({
    resolver: zodResolver(dealSchema) as any,
    defaultValues: {
      stage: 'LEAD',
      probability: 10,
      currency: 'INR',
      ...defaultValues,
    } as any,
  })

  const { data: contactsData } = useContacts({ perPage: 100 })
  const { data: companiesData } = useCompanies()

  const contacts = contactsData?.success ? (contactsData as any).data : []
  const companies = companiesData?.success ? companiesData.data : []

  const handleStageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const stage = e.target.value as any
    setValue('stage', stage)
    setValue('probability', DEAL_PROBABILITY[stage] || 0)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="df-title" className={labelClass}>Deal title *</label>
        <input
          id="df-title"
          {...register('title')}
          placeholder="Website Redesign Project"
          className={cn(inputClass, errors.title && 'border-red-400')}
        />
        {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="df-value" className={labelClass}>Value</label>
          <input
            id="df-value"
            type="number"
            {...register('value')}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="df-currency" className={labelClass}>Currency</label>
          <select id="df-currency" {...register('currency')} className={inputClass}>
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="df-stage" className={labelClass}>Stage</label>
          <select
            id="df-stage"
            {...register('stage')}
            onChange={handleStageChange}
            className={inputClass}
          >
            {Object.entries(DEAL_STAGE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="df-probability" className={labelClass}>Probability (%)</label>
          <input
            id="df-probability"
            type="number"
            {...register('probability')}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="df-contact" className={labelClass}>Contact</label>
          <select id="df-contact" {...register('contactId')} className={inputClass}>
            <option value="">No contact</option>
            {contacts.map((c: any) => (
              <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="df-company" className={labelClass}>Company</label>
          <select id="df-company" {...register('companyId')} className={inputClass}>
            <option value="">No company</option>
            {companies.map((c: any) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="df-closeDate" className={labelClass}>Expected close date</label>
        <input
          id="df-closeDate"
          type="date"
          {...register('closeDate')}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="df-notes" className={labelClass}>Notes</label>
        <textarea
          id="df-notes"
          {...register('notes')}
          rows={3}
          className={inputClass}
          placeholder="Deal details, background..."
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
