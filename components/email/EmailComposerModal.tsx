'use client'

import { useState } from 'react'
import { Mail, Sparkles, X, Send, Loader2, Paperclip, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'

interface EmailComposerModalProps {
  contactId: string
  contactName: string
  contactEmail: string
  dealId?: string
  onClose: () => void
}

export function EmailComposerModal({
  contactId,
  contactName,
  contactEmail,
  dealId,
  onClose,
}: EmailComposerModalProps) {
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [intent, setIntent] = useState('followup')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const queryClient = useQueryClient()

  const handleGenerateAI = async () => {
    setIsGenerating(true)
    try {
      const res = await fetch('/api/email/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contactId, intent }),
      })
      const json = await res.json()
      if (json.success) {
        setSubject(json.data.subject)
        setBody(json.data.body)
        toast.success('AI draft generated!')
      } else {
        toast.error('Could not generate draft')
      }
    } catch {
      toast.error('Network error while generating AI draft')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject.trim() || !body.trim()) {
      toast.error('Subject and Body are required')
      return
    }

    setIsSending(true)
    try {
      const res = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactId,
          toEmail: contactEmail,
          subject,
          body,
          dealId,
        }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Email sent & logged to timeline!')
        queryClient.invalidateQueries({ queryKey: ['contact', contactId] })
        queryClient.invalidateQueries({ queryKey: ['contacts'] })
        onClose()
      } else {
        toast.error(json.error || 'Failed to send email')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[var(--color-border-default)] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border-default)] bg-[var(--color-bg-base)]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[15px] font-semibold text-[var(--color-text-primary)]">Send Email</h2>
              <p className="text-[12px] text-[var(--color-text-tertiary)]">To: {contactName} &lt;{contactEmail}&gt;</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-border-default)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSend} className="p-6 space-y-4">
          {/* AI Generator bar */}
          <div className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 rounded-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
              <select
                value={intent}
                onChange={(e) => setIntent(e.target.value)}
                className="text-xs bg-white border border-blue-200 rounded-md px-2 py-1 font-medium text-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="followup">Follow up on deal</option>
                <option value="proposal">Send Proposal Overview</option>
                <option value="meeting_recap">Meeting Recap</option>
                <option value="cold_intro">Cold Introduction</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleGenerateAI}
              disabled={isGenerating}
              className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1.5 shrink-0 disabled:opacity-50 shadow-sm"
            >
              {isGenerating ? (
                <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Drafting…</>
              ) : (
                <><Sparkles className="w-3.5 h-3.5" /> AI Draft for Me</>
              )}
            </button>
          </div>

          {/* Subject */}
          <div>
            <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
              Subject Line
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Following up on our project discussion"
              className="w-full px-3 py-2 text-sm border border-[var(--color-border-default)] rounded-lg focus:outline-none focus:border-[var(--color-brand-accent)] transition-colors"
            />
          </div>

          {/* Body */}
          <div>
            <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
              Email Content
            </label>
            <textarea
              required
              rows={8}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your email here or click 'AI Draft for Me' to generate..."
              className="w-full px-3 py-2 text-sm border border-[var(--color-border-default)] rounded-lg focus:outline-none focus:border-[var(--color-brand-accent)] transition-colors resize-none font-sans leading-relaxed"
            />
          </div>

          {/* Footer controls */}
          <div className="pt-2 flex items-center justify-between border-t border-[var(--color-border-default)]">
            <span className="text-[11px] text-[var(--color-text-tertiary)]">
              Emails will be logged to {contactName}&apos;s activity timeline.
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSending}
                className="px-5 py-2 bg-[var(--color-brand-accent)] text-white text-xs font-semibold rounded-lg hover:bg-[var(--color-brand-accent-hover)] transition-colors flex items-center gap-1.5 disabled:opacity-50 shadow-sm"
              >
                {isSending ? (
                  <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Sending…</>
                ) : (
                  <><Send className="w-3.5 h-3.5" /> Send & Log Email</>
                )}
              </button>
            </div>
          </div>
        </form>

      </div>
    </div>
  )
}
