'use client'

import { useState } from 'react'
import { MessageSquare, X, ExternalLink, Send, CheckCircle2, Sparkles, Phone } from 'lucide-react'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'

interface WhatsAppModalProps {
  contactId: string
  contactName: string
  phone: string
  onClose: () => void
}

export function WhatsAppModal({
  contactId,
  contactName,
  phone,
  onClose,
}: WhatsAppModalProps) {
  const firstName = contactName.split(' ')[0]
  const [message, setMessage] = useState(
    `Hi ${firstName}, following up on our recent discussion. Do you have a few minutes for a quick chat?`
  )
  const [template, setTemplate] = useState('followup')
  const queryClient = useQueryClient()

  const handleTemplateChange = (type: string) => {
    setTemplate(type)
    if (type === 'followup') {
      setMessage(`Hi ${firstName}, following up on our recent discussion. Do you have a few minutes for a quick chat?`)
    } else if (type === 'meeting') {
      setMessage(`Hi ${firstName}, confirming our scheduled call today. Looking forward to speaking!`)
    } else if (type === 'proposal') {
      setMessage(`Hi ${firstName}, I've sent over the customized proposal for your review. Let me know your thoughts!`)
    } else if (type === 'checkin') {
      setMessage(`Hi ${firstName}, hope you're having a great week! Just checking in to see how things are going with your team.`)
    }
  }

  const formatWhatsAppPhone = (raw: string) => {
    const cleaned = raw.replace(/\D/g, '')
    // If 10 digits (India local format), prepend 91
    if (cleaned.length === 10) return `91${cleaned}`
    return cleaned
  }

  const handleLaunchWhatsApp = async () => {
    const formattedPhone = formatWhatsAppPhone(phone)
    if (!formattedPhone) {
      toast.error('Invalid phone number')
      return
    }

    // 1. Open WhatsApp Web or Mobile
    const encodedMsg = encodeURIComponent(message)
    const waUrl = `https://wa.me/${formattedPhone}?text=${encodedMsg}`
    window.open(waUrl, '_blank')

    // 2. Log Activity to CRM Contact Timeline
    try {
      await fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'NOTE',
          title: `WhatsApp Message to ${contactName}`,
          description: `[WhatsApp Logged]: "${message}"`,
          contactId,
        }),
      })
      toast.success('WhatsApp launched & logged to timeline!')
      queryClient.invalidateQueries({ queryKey: ['contact', contactId] })
      queryClient.invalidateQueries({ queryKey: ['contacts'] })
    } catch (e) {
      console.error(e)
    }

    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[var(--color-border-default)] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border-default)] bg-emerald-600 text-white">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-emerald-200" />
            <div>
              <h2 className="text-[15px] font-bold">WhatsApp Assistant</h2>
              <p className="text-[11px] text-emerald-100">Direct message & timeline logger</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-slate-500 font-medium">Recipient Phone</span>
            <span className="font-bold text-slate-900 flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-emerald-600" /> {phone}
            </span>
          </div>

          {/* Quick Template Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Quick Message Template
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleTemplateChange('followup')}
                className={`p-2 rounded-lg border text-left font-medium transition-colors ${
                  template === 'followup' ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                💬 Quick Follow-up
              </button>
              <button
                type="button"
                onClick={() => handleTemplateChange('proposal')}
                className={`p-2 rounded-lg border text-left font-medium transition-colors ${
                  template === 'proposal' ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                📄 Proposal Sent
              </button>
              <button
                type="button"
                onClick={() => handleTemplateChange('meeting')}
                className={`p-2 rounded-lg border text-left font-medium transition-colors ${
                  template === 'meeting' ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                🤝 Confirm Meeting
              </button>
              <button
                type="button"
                onClick={() => handleTemplateChange('checkin')}
                className={`p-2 rounded-lg border text-left font-medium transition-colors ${
                  template === 'checkin' ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                👋 Casual Check-in
              </button>
            </div>
          </div>

          {/* Message Area */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              WhatsApp Message Preview
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-emerald-500 transition-colors leading-relaxed font-sans"
            />
          </div>

          <div className="p-3 bg-emerald-50/60 border border-emerald-200/60 rounded-xl text-[11px] text-emerald-900 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Clicking launch will open WhatsApp with your message pre-filled and record an entry on {contactName}&apos;s activity timeline.
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleLaunchWhatsApp}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Launch WhatsApp & Log
          </button>
        </div>

      </div>
    </div>
  )
}
