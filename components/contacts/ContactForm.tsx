'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { contactSchema } from '@/lib/validations'
import { LEAD_STATUS_LABELS } from '@/lib/constants'
import { useCompanies } from '@/hooks/useCompanies'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ContactInput } from '@/lib/validations'

interface ContactFormProps {
  defaultValues?: Partial<ContactInput>
  onSubmit: (data: ContactInput) => void
  onCancel?: () => void
  isLoading?: boolean
  submitLabel?: string
}

const inputClass =
  'w-full px-3 py-2 text-sm border border-[var(--color-border-default)] rounded-lg bg-white text-[var(--color-text-primary)] placeholder-[var(--color-text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)] focus:border-transparent transition-all'

const labelClass = 'block text-xs font-medium text-[var(--color-text-secondary)] mb-1'

const errorClass = 'text-xs text-red-500 mt-1'

export function ContactForm({
  defaultValues,
  onSubmit,
  onCancel,
  isLoading = false,
  submitLabel = 'Save contact',
}: ContactFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema) as any,
    defaultValues: {
      leadStatus: 'NEW',
      tags: [],
      ...defaultValues,
    } as any,
  })

  const tags = watch('tags') ?? []

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const input = e.currentTarget
      const value = input.value.trim()
      if (value && !tags.includes(value)) {
        setValue('tags', [...tags, value])
        input.value = ''
      }
    }
  }

  const removeTag = (tag: string) => {
    setValue('tags', tags.filter((t) => t !== tag))
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Name row */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="cf-firstName" className={labelClass}>
            First name <span className="text-red-500">*</span>
          </label>
          <input
            id="cf-firstName"
            {...register('firstName')}
            placeholder="Arjun"
            className={cn(inputClass, errors.firstName && 'border-red-400')}
          />
          {errors.firstName && <p className={errorClass}>{errors.firstName.message}</p>}
        </div>
        <div>
          <label htmlFor="cf-lastName" className={labelClass}>
            Last name <span className="text-red-500">*</span>
          </label>
          <input
            id="cf-lastName"
            {...register('lastName')}
            placeholder="Sharma"
            className={cn(inputClass, errors.lastName && 'border-red-400')}
          />
          {errors.lastName && <p className={errorClass}>{errors.lastName.message}</p>}
        </div>
      </div>

      {/* Email */}
      <div>
        <label htmlFor="cf-email" className={labelClass}>Email</label>
        <input
          id="cf-email"
          type="email"
          {...register('email')}
          placeholder="arjun@acme.com"
          className={cn(inputClass, errors.email && 'border-red-400')}
        />
        {errors.email && <p className={errorClass}>{errors.email.message}</p>}
      </div>

      {/* Phone + Title row */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="cf-phone" className={labelClass}>Phone</label>
          <input
            id="cf-phone"
            type="tel"
            {...register('phone')}
            placeholder="+91 98765 43210"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="cf-title" className={labelClass}>Job title</label>
          <input
            id="cf-title"
            {...register('title')}
            placeholder="Marketing Manager"
            className={inputClass}
          />
        </div>
      </div>

      {/* Lead Status + Source */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="cf-leadStatus" className={labelClass}>Lead status</label>
          <select
            id="cf-leadStatus"
            {...register('leadStatus')}
            className={inputClass}
          >
            {Object.entries(LEAD_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cf-source" className={labelClass}>Lead source</label>
          <select id="cf-source" {...register('source')} className={inputClass}>
            <option value="">Select source</option>
            <option value="website">Website</option>
            <option value="referral">Referral</option>
            <option value="linkedin">LinkedIn</option>
            <option value="instagram">Instagram</option>
            <option value="cold_outreach">Cold outreach</option>
            <option value="event">Event</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      {/* LinkedIn */}
      <div>
        <label htmlFor="cf-linkedIn" className={labelClass}>LinkedIn URL</label>
        <input
          id="cf-linkedIn"
          {...register('linkedIn')}
          placeholder="https://linkedin.com/in/arjunsharma"
          className={cn(inputClass, errors.linkedIn && 'border-red-400')}
        />
        {errors.linkedIn && <p className={errorClass}>{errors.linkedIn.message}</p>}
      </div>

      {/* Tags */}
      <div>
        <label className={labelClass}>Tags</label>
        <div
          className={cn(
            'flex flex-wrap gap-1.5 p-2 border border-[var(--color-border-default)] rounded-lg bg-white min-h-[40px]',
            'focus-within:ring-2 focus-within:ring-[var(--color-brand-accent)] focus-within:border-transparent'
          )}
        >
          {tags.map((tag) => (
            <span
              key={tag}
              className="flex items-center gap-1 px-2 py-0.5 bg-orange-100 text-orange-700 text-xs rounded-full"
            >
              {tag}
              <button type="button" onClick={() => removeTag(tag)} aria-label={`Remove tag ${tag}`}>
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          <input
            className="flex-1 min-w-[80px] text-sm outline-none bg-transparent placeholder-[var(--color-text-tertiary)]"
            placeholder="Type + Enter to add tags"
            onKeyDown={handleAddTag}
          />
        </div>
      </div>

      {/* Notes */}
      <div>
        <label htmlFor="cf-notes" className={labelClass}>Notes</label>
        <textarea
          id="cf-notes"
          {...register('notes')}
          rows={3}
          placeholder="Any additional context..."
          className={inputClass}
        />
      </div>

      {/* Actions */}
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
