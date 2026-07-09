'use client'

import { useState } from 'react'
import { CalendarCheck, Plus, Video, Search, ChevronLeft, ChevronRight, Clock, MapPin, Users } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const MOCK_MEETINGS = [
  { id: '1', title: 'Product Demo - Acme Corp', time: '10:00 AM - 11:00 AM', date: 'Today', attendees: ['John D.', 'Sarah W.'], type: 'Video', link: 'meet.google.com/abc', status: 'Upcoming' },
  { id: '2', title: 'Negotiation Call', time: '2:30 PM - 3:00 PM', date: 'Today', attendees: ['Jane S.'], type: 'Phone', link: '+1 234 567 8900', status: 'Upcoming' },
  { id: '3', title: 'Monthly Review', time: '11:00 AM - 12:00 PM', date: 'Tomorrow', attendees: ['Team'], type: 'In Person', link: 'Conference Room A', status: 'Scheduled' },
  { id: '4', title: 'Initial Discovery', time: '4:00 PM - 4:45 PM', date: 'Tomorrow', attendees: ['Alice A.'], type: 'Video', link: 'zoom.us/j/123', status: 'Scheduled' },
]

export default function MeetingsPage() {
  const [selectedDate, setSelectedDate] = useState('Today')
  const [meetings] = useState(MOCK_MEETINGS)

  const filteredMeetings = meetings.filter(m => m.date === selectedDate)

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-text-primary)] tracking-tight">Meetings</h1>
          <p className="text-[var(--color-text-secondary)] text-[13px] mt-0.5">Manage your calendar and schedule calls.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-64 hidden sm:block">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
            <input type="text" placeholder="Search meetings..." className="w-full pl-8 pr-3 py-1.5 text-[13px] border border-[var(--color-border-default)] rounded bg-white focus:outline-none focus:border-[var(--color-brand-accent)] transition-colors" />
          </div>
          <button 
            onClick={() => toast('Schedule modal opened (Mock)')}
            className="h-8 px-3 flex items-center gap-1.5 text-[13px] font-medium rounded bg-[var(--color-brand-primary)] text-white hover:bg-slate-800 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Schedule
          </button>
        </div>
      </div>

      {/* Split Pane */}
      <div className="flex-1 flex gap-4 min-h-0">
        
        {/* Left Pane: Mini Calendar/Agenda Nav */}
        <div className="w-[280px] flex flex-col bg-white rounded border border-[var(--color-border-default)] shadow-sm shrink-0">
          <div className="p-3 border-b border-[var(--color-border-default)] flex items-center justify-between">
            <h3 className="text-[13px] font-semibold text-[var(--color-text-primary)]">October 2023</h3>
            <div className="flex items-center gap-1">
              <button className="p-1 hover:bg-[var(--color-bg-subtle)] rounded text-[var(--color-text-secondary)]"><ChevronLeft className="w-4 h-4" /></button>
              <button className="p-1 hover:bg-[var(--color-bg-subtle)] rounded text-[var(--color-text-secondary)]"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
          <div className="p-2 border-b border-[var(--color-border-default)]">
            {/* Mock Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 text-center mb-1">
              {['S','M','T','W','T','F','S'].map((d, i) => <div key={i} className="text-[10px] font-semibold text-[var(--color-text-tertiary)]">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {Array.from({length: 31}).map((_, i) => (
                <button 
                  key={i} 
                  className={cn(
                    "h-7 w-7 text-[11px] font-medium rounded flex items-center justify-center mx-auto hover:bg-[var(--color-bg-subtle)] transition-colors",
                    i + 1 === 24 ? "bg-[var(--color-brand-primary)] text-white hover:bg-[var(--color-brand-primary)]" : "text-[var(--color-text-primary)]",
                    i + 1 === 25 ? "font-bold text-[var(--color-brand-accent)] border border-[var(--color-brand-accent)]" : ""
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            <h4 className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider px-2 py-1">Agenda</h4>
            <button 
              onClick={() => setSelectedDate('Today')}
              className={cn(
                "w-full text-left px-3 py-2 rounded text-[12px] font-medium transition-colors flex justify-between",
                selectedDate === 'Today' ? "bg-[var(--color-brand-accent)]/10 text-[var(--color-brand-accent)]" : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)]"
              )}
            >
              Today <span className="bg-white px-1.5 rounded text-[10px] border border-[var(--color-border-default)]">2</span>
            </button>
            <button 
              onClick={() => setSelectedDate('Tomorrow')}
              className={cn(
                "w-full text-left px-3 py-2 rounded text-[12px] font-medium transition-colors flex justify-between",
                selectedDate === 'Tomorrow' ? "bg-[var(--color-brand-accent)]/10 text-[var(--color-brand-accent)]" : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)]"
              )}
            >
              Tomorrow <span className="bg-white px-1.5 rounded text-[10px] border border-[var(--color-border-default)]">2</span>
            </button>
          </div>
        </div>

        {/* Right Pane: Meeting List */}
        <div className="flex-1 bg-white rounded border border-[var(--color-border-default)] shadow-sm flex flex-col min-h-0">
          <div className="p-4 border-b border-[var(--color-border-default)] flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-[var(--color-text-primary)]">
              {selectedDate === 'Today' ? 'Today, Oct 24' : 'Tomorrow, Oct 25'}
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {filteredMeetings.length > 0 ? (
              filteredMeetings.map((meeting) => (
                <div key={meeting.id} className="group border border-[var(--color-border-default)] rounded-lg p-4 hover:border-[var(--color-brand-accent)] hover:shadow-sm transition-all flex gap-4">
                  <div className="w-16 shrink-0 text-center border-r border-[var(--color-border-default)] pr-4 flex flex-col justify-center">
                    <span className="text-[14px] font-bold text-[var(--color-text-primary)]">{meeting.time.split(' - ')[0]}</span>
                    <span className="text-[10px] text-[var(--color-text-tertiary)]">{meeting.time.split(' - ')[1]}</span>
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)]">{meeting.title}</h3>
                      {meeting.type === 'Video' && (
                        <button 
                          onClick={() => toast(`Joining ${meeting.link}...`)}
                          className="h-7 px-3 flex items-center gap-1.5 text-[11px] font-bold rounded bg-[var(--color-brand-accent)] text-white hover:bg-blue-700 transition-colors shadow-sm uppercase tracking-wider"
                        >
                          <Video className="w-3 h-3" /> Join Call
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-[12px] text-[var(--color-text-secondary)]">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
                        {meeting.type} - {meeting.link}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
                        {meeting.attendees.join(', ')}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-[var(--color-text-tertiary)]">
                <CalendarCheck className="w-12 h-12 mb-3 opacity-20" />
                <p className="text-[13px] font-medium">No meetings scheduled for this day.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
