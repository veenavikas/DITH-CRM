'use client'

import { useState, useEffect } from 'react'
import { CalendarCheck, Plus, Video, Search, Clock, MapPin, Users, PhoneCall, Building2, User } from 'lucide-react'
import { toast } from 'sonner'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { ScheduleMeetingModal } from '@/components/meetings/ScheduleMeetingModal'
import { cn } from '@/lib/utils'
import { format, formatDistanceToNow } from 'date-fns'

interface MeetingItem {
  id: string
  title: string
  description?: string
  dueDate?: string
  outcome?: string
  createdAt: string
  owner?: { name?: string }
  contact?: { firstName: string; lastName: string; email?: string }
  company?: { name: string }
  deal?: { title: string }
}

export default function MeetingsPage() {
  const [meetings, setMeetings] = useState<MeetingItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showScheduleModal, setShowScheduleModal] = useState(false)

  const loadMeetings = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/meetings')
      const json = await res.json()
      if (json.success) {
        setMeetings(json.data)
      }
    } catch {
      toast.error('Failed to load meetings')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadMeetings()
  }, [])

  const filteredMeetings = meetings.filter(m =>
    m.title.toLowerCase().includes(search.toLowerCase()) ||
    (m.description && m.description.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="h-full flex flex-col space-y-4 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)] tracking-tight">Calendar & Meetings</h1>
          <p className="text-[var(--color-text-tertiary)] text-[13px] mt-0.5">Schedule client calls, demos, and reviews</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-64 hidden sm:block">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
            <input
              type="text"
              placeholder="Search meetings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-[13px] border border-[var(--color-border-default)] rounded-lg bg-white focus:outline-none focus:border-[var(--color-brand-accent)] transition-colors"
            />
          </div>
          <button
            onClick={() => setShowScheduleModal(true)}
            className="h-8 px-3 flex items-center gap-1.5 text-[13px] font-semibold rounded bg-[var(--color-brand-primary)] text-white hover:bg-slate-800 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Schedule Meeting
          </button>
        </div>
      </div>

      {isLoading ? (
        <PageLoader />
      ) : filteredMeetings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-[var(--color-border-default)]">
          <CalendarCheck className="w-12 h-12 text-[var(--color-text-tertiary)] mb-4" />
          <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">No meetings scheduled</h3>
          <p className="text-[var(--color-text-tertiary)] text-sm max-w-xs text-center mt-1">
            Click &quot;Schedule Meeting&quot; to add upcoming demos, discovery calls, or client reviews.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[var(--color-border-default)] shadow-sm divide-y divide-[var(--color-border-default)] overflow-hidden">
          {filteredMeetings.map((meeting) => (
            <div key={meeting.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--color-bg-subtle)] transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Video className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{meeting.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                    {meeting.dueDate && (
                      <span className="flex items-center gap-1 font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                        <Clock className="w-3 h-3" /> {format(new Date(meeting.dueDate), 'MMM d, yyyy · h:mm a')}
                      </span>
                    )}
                    {meeting.outcome && (
                      <span className="flex items-center gap-1 text-slate-600">
                        <MapPin className="w-3 h-3 text-slate-400" /> {meeting.outcome}
                      </span>
                    )}
                  </div>
                  {meeting.description && (
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed bg-slate-50 p-2 rounded-lg border border-slate-100 max-w-xl">
                      {meeting.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                {meeting.contact && (
                  <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-blue-600" /> {meeting.contact.firstName} {meeting.contact.lastName}
                  </span>
                )}
                <span className="text-[11px] text-slate-400">
                  Host: {meeting.owner?.name || 'Admin'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <ScheduleMeetingModal
          onClose={() => setShowScheduleModal(false)}
          onSuccess={loadMeetings}
        />
      )}
    </div>
  )
}
