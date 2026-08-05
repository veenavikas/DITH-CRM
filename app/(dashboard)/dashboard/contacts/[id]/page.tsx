'use client'

import { useContact, useUpdateContact, useDeleteContact } from '@/hooks/useContacts'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Mail, Phone, Building2, Tag, Calendar,
  Edit3, Trash2, TrendingUp, Clock, ExternalLink
} from 'lucide-react'
import { LEAD_STATUS_LABELS, LEAD_STATUS_COLORS, ACTIVITY_TYPE_ICONS, ACTIVITY_TYPE_LABELS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { formatDistanceToNow } from 'date-fns'
import { useState, use } from 'react'
import { ContactForm } from '@/components/contacts/ContactForm'
import { LeadScoreExplanationModal } from '@/components/contacts/LeadScoreExplanationModal'
import { EmailComposerModal } from '@/components/email/EmailComposerModal'
import { WhatsAppModal } from '@/components/shared/WhatsAppModal'
import type { ContactInput } from '@/lib/validations'

function LeadScoreBar({ score, onExplain }: { score: number | null; onExplain?: () => void }) {
  if (score === null) return null
  const color = score >= 70 ? 'bg-green-500' : score >= 30 ? 'bg-amber-500' : 'bg-red-500'
  return (
    <div className="space-y-1.5 bg-[var(--color-bg-base)] p-3 rounded-xl border border-[var(--color-border-default)]">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--color-text-tertiary)] font-medium">Lead score</span>
        <div className="flex items-center gap-1.5">
          <span className={cn('font-bold', score >= 70 ? 'text-green-600' : score >= 30 ? 'text-amber-600' : 'text-red-600')}>
            {score}/100
          </span>
          {onExplain && (
            <button
              onClick={onExplain}
              className="text-[10px] text-blue-600 hover:text-blue-800 font-semibold underline underline-offset-2 ml-1"
            >
              Why this score?
            </button>
          )}
        </div>
      </div>
      <div className="h-2 bg-[var(--color-bg-subtle)] rounded-full overflow-hidden">
        <div className={cn('h-full rounded-full transition-all', color)} style={{ width: `${score}%` }} />
      </div>
    </div>
  )
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default function ContactDetailPage({ params }: PageProps) {
  const { id } = use(params)
  const { data, isLoading, isError } = useContact(id)
  const updateContact = useUpdateContact(id)
  const deleteContact = useDeleteContact()
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [showScoreModal, setShowScoreModal] = useState(false)
  const [showEmailModal, setShowEmailModal] = useState(false)
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false)

  if (isLoading) return <PageLoader />
  if (isError || !data || !data.success) {
    return (
      <div className="text-center py-16">
        <p className="text-[var(--color-text-tertiary)]">Contact not found.</p>
        <Link href="/dashboard/contacts" className="text-[var(--color-brand-accent)] text-sm hover:underline mt-2 inline-block">
          ← Back to contacts
        </Link>
      </div>
    )
  }

  const contact = data.data
  const activities = (contact as unknown as { activities?: unknown[] }).activities ?? []
  const deals = (contact as unknown as { deals?: unknown[] }).deals ?? []

  const handleUpdate = async (formData: ContactInput) => {
    const result = await updateContact.mutateAsync(formData)
    if (result.success) setEditing(false)
  }

  const handleDelete = async () => {
    const result = await deleteContact.mutateAsync(id)
    if (result.success) router.push('/dashboard/contacts')
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Back button */}
      <Link
        href="/dashboard/contacts"
        className="inline-flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-brand-accent)] transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Contacts
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ─── Left Panel ─── */}
        <div className="lg:col-span-1 space-y-4">
          {/* Profile card */}
          <div className="bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-default)] p-5">
            <div className="flex items-start justify-between mb-4">
              {/* Avatar */}
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-lg font-bold">
                {contact.avatar ? (
                  <img src={contact.avatar} alt="" className="w-full h-full rounded-xl object-cover" />
                ) : (
                  `${contact.firstName[0]}${contact.lastName[0]}`
                )}
              </div>
              {/* Actions */}
              <div className="flex gap-1">
                <button
                  id="edit-contact-btn"
                  onClick={() => setEditing(true)}
                  className="p-2 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] rounded-lg transition-colors"
                  aria-label="Edit contact"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  id="delete-contact-btn"
                  onClick={() => setConfirmDelete(true)}
                  className="p-2 text-[var(--color-text-tertiary)] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  aria-label="Delete contact"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h1 className="text-lg font-semibold text-[var(--color-text-primary)]">
              {contact.firstName} {contact.lastName}
            </h1>
            {contact.title && (
              <p className="text-sm text-[var(--color-text-secondary)]">{contact.title}</p>
            )}
            {contact.company && (
              <Link
                href={`/dashboard/companies/${contact.company.id}`}
                className="flex items-center gap-1.5 mt-1.5 text-sm text-[var(--color-brand-accent)] hover:underline"
              >
                <Building2 className="w-3.5 h-3.5" />
                {contact.company.name}
              </Link>
            )}

            {/* Status badge */}
            <div className="mt-3">
              <span
                className={cn(
                  'text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wide',
                  LEAD_STATUS_COLORS[contact.leadStatus]
                )}
              >
                {LEAD_STATUS_LABELS[contact.leadStatus]}
              </span>
            </div>

            {/* Lead score */}
            <div className="mt-4">
              <LeadScoreBar score={contact.leadScore} onExplain={() => setShowScoreModal(true)} />
            </div>

            {/* Email quick action */}
            {contact.email && (
              <button
                onClick={() => setShowEmailModal(true)}
                className="w-full mt-3 py-2 px-3 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-blue-200"
              >
                <Mail className="w-3.5 h-3.5" /> Send Email via Copilot
              </button>
            )}
          </div>

          {/* Contact details */}
          <div className="bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-default)] p-5 space-y-3">
            <h3 className="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wide">
              Contact info
            </h3>
            {contact.email && (
              <a href={`mailto:${contact.email}`} className="flex items-center gap-2.5 group">
                <Mail className="w-4 h-4 text-[var(--color-text-tertiary)] shrink-0" />
                <span className="text-sm text-[var(--color-text-secondary)] group-hover:text-[var(--color-brand-accent)] transition-colors truncate">
                  {contact.email}
                </span>
              </a>
            )}
            {contact.phone && (
              <div className="flex items-center justify-between group">
                <a href={`tel:${contact.phone}`} className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[var(--color-text-tertiary)] shrink-0" />
                  <span className="text-sm text-[var(--color-text-secondary)] group-hover:text-[var(--color-brand-accent)] transition-colors">
                    {contact.phone}
                  </span>
                </a>
                <button
                  onClick={() => setShowWhatsAppModal(true)}
                  className="px-2 py-0.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded text-[11px] font-bold border border-emerald-200 transition-colors"
                >
                  WhatsApp
                </button>
              </div>
            )}
            {contact.linkedIn && (
              <a href={contact.linkedIn} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 group">
                <ExternalLink className="w-4 h-4 text-[var(--color-text-tertiary)] shrink-0" />
                <span className="text-sm text-[var(--color-text-secondary)] group-hover:text-[var(--color-brand-accent)] transition-colors">
                  LinkedIn profile
                </span>
              </a>
            )}
            {contact.source && (
              <div className="flex items-center gap-2.5">
                <Tag className="w-4 h-4 text-[var(--color-text-tertiary)] shrink-0" />
                <span className="text-sm text-[var(--color-text-secondary)] capitalize">
                  Source: {contact.source}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-[var(--color-text-tertiary)] shrink-0" />
              <span className="text-sm text-[var(--color-text-secondary)]">
                Added {formatDistanceToNow(new Date(contact.createdAt), { addSuffix: true })}
              </span>
            </div>
          </div>

          {/* Tags */}
          {contact.tags.length > 0 && (
            <div className="bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-default)] p-5">
              <h3 className="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wide mb-3">
                Tags
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {contact.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 bg-orange-50 text-orange-700 text-xs rounded-full font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Linked deals */}
          {deals.length > 0 && (
            <div className="bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-default)] p-5">
              <h3 className="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wide mb-3">
                Deals ({deals.length})
              </h3>
              <div className="space-y-2">
                {(deals as Array<{ id: string; title: string; value: number; currency: string; stage: string }>).map((deal) => (
                  <Link
                    key={deal.id}
                    href={`/dashboard/deals/${deal.id}`}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-[var(--color-bg-subtle)] transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
                      <span className="text-sm font-medium text-[var(--color-text-primary)] truncate">{deal.title}</span>
                    </div>
                    <span className="text-xs text-[var(--color-text-secondary)] shrink-0 ml-2">
                      {deal.currency} {deal.value.toLocaleString()}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ─── Right Panel: Activity timeline ─── */}
        <div className="lg:col-span-2 space-y-4">
          {/* Notes */}
          {contact.notes && (
            <div className="bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-default)] p-5">
              <h3 className="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wide mb-3">
                Notes
              </h3>
              <p className="text-sm text-[var(--color-text-primary)] leading-relaxed whitespace-pre-wrap">
                {contact.notes}
              </p>
            </div>
          )}

          {/* Activity timeline */}
          <div className="bg-[var(--color-bg-surface)] rounded-xl border border-[var(--color-border-default)] p-5">
            <h3 className="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wide mb-4">
              Activity timeline
            </h3>

            {activities.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="w-8 h-8 text-[var(--color-text-tertiary)] mx-auto mb-2" />
                <p className="text-sm text-[var(--color-text-secondary)]">No activities yet</p>
                <p className="text-xs text-[var(--color-text-tertiary)] mt-1">
                  Log a call, meeting, or note to start the timeline.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {(activities as Array<{
                  id: string; type: string; title: string; description?: string;
                  completedAt?: string; createdAt: string; owner?: { name?: string }
                }>).map((activity, idx) => (
                  <div key={activity.id} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-[var(--color-bg-subtle)] flex items-center justify-center text-sm">
                        {ACTIVITY_TYPE_ICONS[activity.type] ?? '📌'}
                      </div>
                      {idx < activities.length - 1 && (
                        <div className="w-px flex-1 bg-[var(--color-border-default)] my-1" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium text-[var(--color-text-primary)]">
                            {activity.title}
                          </p>
                          <p className="text-xs text-[var(--color-text-tertiary)] mt-0.5">
                            {ACTIVITY_TYPE_LABELS[activity.type] ?? activity.type}
                            {activity.owner?.name && ` · ${activity.owner.name}`}
                          </p>
                        </div>
                        <span className="text-xs text-[var(--color-text-tertiary)] shrink-0">
                          {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      {activity.description && (
                        <p className="text-sm text-[var(--color-text-secondary)] mt-1 leading-relaxed">
                          {activity.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit slide-over */}
      {editing && (
        <div className="fixed inset-0 z-50 flex">
          <button className="flex-1 bg-black/40" onClick={() => setEditing(false)} aria-label="Close" />
          <div className="w-full max-w-md bg-white shadow-xl flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-[var(--color-border-default)]">
              <h2 className="font-semibold text-[var(--color-text-primary)]">Edit contact</h2>
              <button onClick={() => setEditing(false)} className="text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]">✕</button>
            </div>
            <div className="flex-1 p-6 overflow-y-auto">
              <ContactForm
                defaultValues={{
                  firstName: contact.firstName,
                  lastName: contact.lastName,
                  email: contact.email ?? '',
                  phone: contact.phone ?? '',
                  title: contact.title ?? '',
                  linkedIn: contact.linkedIn ?? '',
                  source: contact.source ?? '',
                  tags: contact.tags,
                  notes: contact.notes ?? '',
                  leadStatus: contact.leadStatus,
                }}
                onSubmit={handleUpdate}
                onCancel={() => setEditing(false)}
                isLoading={updateContact.isPending}
                submitLabel="Save changes"
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm dialog */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setConfirmDelete(false)} />
          <div className="relative bg-white rounded-xl shadow-xl p-6 max-w-sm w-full">
            <h3 className="font-semibold text-[var(--color-text-primary)] mb-2">Delete contact?</h3>
            <p className="text-sm text-[var(--color-text-secondary)] mb-4">
              This will permanently delete <strong>{contact.firstName} {contact.lastName}</strong> and all associated data. This cannot be undone.
            </p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                id="confirm-delete-btn"
                onClick={handleDelete}
                disabled={deleteContact.isPending}
                className="px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-60"
              >
                {deleteContact.isPending ? 'Deleting…' : 'Delete contact'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Score breakdown modal */}
      {showScoreModal && (
        <LeadScoreExplanationModal
          contactId={id}
          contactName={`${contact.firstName} ${contact.lastName}`}
          onClose={() => setShowScoreModal(false)}
        />
      )}

      {/* Smart Email Composer modal */}
      {showEmailModal && contact.email && (
        <EmailComposerModal
          contactId={id}
          contactName={`${contact.firstName} ${contact.lastName}`}
          contactEmail={contact.email}
          onClose={() => setShowEmailModal(false)}
        />
      )}

      {/* WhatsApp Assistant modal */}
      {showWhatsAppModal && contact.phone && (
        <WhatsAppModal
          contactId={id}
          contactName={`${contact.firstName} ${contact.lastName}`}
          phone={contact.phone}
          onClose={() => setShowWhatsAppModal(false)}
        />
      )}
    </div>
  )
}
