import { useState } from 'react'

export interface LeadInput {
  name: string
  contact: string
  email: string
  phone: string
  title: string
  source: string
  status: string
  notes: string
}

interface LeadFormProps {
  onSubmit: (data: LeadInput) => void
  onCancel: () => void
  isLoading?: boolean
}

export function LeadForm({ onSubmit, onCancel, isLoading }: LeadFormProps) {
  const [formData, setFormData] = useState<LeadInput>({
    name: '',
    contact: '',
    email: '',
    phone: '',
    title: '',
    source: 'Website',
    status: 'NEW',
    notes: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col h-full">
      <div className="flex-1 space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">
            Company / Lead Name <span className="text-red-500">*</span>
          </label>
          <input
            id="name"
            required
            type="text"
            className="w-full px-3 py-2 border border-[var(--color-border-default)] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)]"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Acme Corporation"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="contact" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">
              Contact Person
            </label>
            <input
              id="contact"
              type="text"
              className="w-full px-3 py-2 border border-[var(--color-border-default)] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)]"
              value={formData.contact}
              onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
              placeholder="e.g. John Doe"
            />
          </div>
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">
              Job Title
            </label>
            <input
              id="title"
              type="text"
              className="w-full px-3 py-2 border border-[var(--color-border-default)] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)]"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. VP Sales"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="w-full px-3 py-2 border border-[var(--color-border-default)] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)]"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="john@example.com"
            />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">
              Phone
            </label>
            <input
              id="phone"
              type="tel"
              className="w-full px-3 py-2 border border-[var(--color-border-default)] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)]"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+1 (555) 000-0000"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="source" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">
              Lead Source
            </label>
            <select
              id="source"
              className="w-full px-3 py-2 border border-[var(--color-border-default)] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)] bg-white"
              value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value })}
            >
              <option value="Website">Website</option>
              <option value="Referral">Referral</option>
              <option value="Cold Call">Cold Call</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Event">Event</option>
            </select>
          </div>

          <div>
            <label htmlFor="status" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">
              Status
            </label>
            <select
              id="status"
              className="w-full px-3 py-2 border border-[var(--color-border-default)] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)] bg-white"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="NEW">New</option>
              <option value="CONTACTED">Contacted</option>
              <option value="QUALIFIED">Qualified</option>
              <option value="LOST">Lost</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">
            Notes
          </label>
          <textarea
            id="notes"
            rows={3}
            className="w-full px-3 py-2 border border-[var(--color-border-default)] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)]"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Add background context or meeting notes..."
          />
        </div>

        <div>
          <label htmlFor="status" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">
            Status
          </label>
          <select
            id="status"
            className="w-full px-3 py-2 border border-[var(--color-border-default)] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)] bg-white"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          >
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="QUALIFIED">Qualified</option>
            <option value="LOST">Lost</option>
          </select>
        </div>
      </div>

      <div className="mt-8 pt-4 border-t border-[var(--color-border-default)] flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] rounded-md transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-white bg-[var(--color-brand-accent)] hover:bg-[var(--color-brand-accent-hover)] rounded-md transition-colors disabled:opacity-50"
        >
          {isLoading ? 'Saving...' : 'Save Lead'}
        </button>
      </div>
    </form>
  )
}
