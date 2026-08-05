'use client'

import { useState } from 'react'
import { 
  History, 
  User, 
  TrendingUp, 
  Building2, 
  FolderKanban, 
  CheckCircle2,
  Clock,
  Filter,
  Search,
  PhoneCall,
  Mail,
  FileText,
  Video,
  Users,
  CheckSquare
} from 'lucide-react'
import { useActivities } from '@/hooks/useActivities'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { formatDistanceToNow } from 'date-fns'
import { cn } from '@/lib/utils'
import Link from 'next/link'

const TYPE_ICONS: Record<string, any> = {
  CALL: PhoneCall,
  EMAIL: Mail,
  MEETING: Users,
  NOTE: FileText,
  TASK: CheckSquare,
  DEMO: Video,
  CONTACT: User,
  DEAL: TrendingUp,
  COMPANY: Building2,
  PROJECT: FolderKanban,
  MILESTONE: CheckCircle2,
}

const TYPE_COLORS: Record<string, string> = {
  CALL: 'text-blue-600 bg-blue-50',
  EMAIL: 'text-indigo-600 bg-indigo-50',
  MEETING: 'text-purple-600 bg-purple-50',
  NOTE: 'text-amber-600 bg-amber-50',
  TASK: 'text-emerald-600 bg-emerald-50',
  DEMO: 'text-cyan-600 bg-cyan-50',
  CONTACT: 'text-orange-500 bg-orange-50',
  DEAL: 'text-green-500 bg-green-50',
  COMPANY: 'text-blue-500 bg-blue-50',
  PROJECT: 'text-purple-500 bg-purple-50',
  MILESTONE: 'text-emerald-500 bg-emerald-50',
}

export default function ActivitiesPage() {
  const [type, setType] = useState('')
  const { data, isLoading } = useActivities({ type })

  const activities = data?.success ? data.data : []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--color-text-primary)]">Activity Feed</h1>
        <p className="text-sm text-[var(--color-text-tertiary)] mt-0.5">
          A real-time timeline of everything happening in your agency
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-tertiary)]" />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="pl-10 pr-8 py-2 bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)] appearance-none transition-all cursor-pointer"
          >
            <option value="">All activity types</option>
            <option value="CALL">Calls</option>
            <option value="EMAIL">Emails</option>
            <option value="MEETING">Meetings</option>
            <option value="NOTE">Notes</option>
            <option value="TASK">Tasks</option>
            <option value="CONTACT">Contacts</option>
            <option value="DEAL">Deals</option>
            <option value="COMPANY">Companies</option>
            <option value="PROJECT">Projects</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <PageLoader />
      ) : activities.length > 0 ? (
        <div className="bg-white rounded-2xl border border-[var(--color-border-default)] divide-y divide-[var(--color-border-default)] overflow-hidden">
          {activities.map((activity) => {
            const Icon = TYPE_ICONS[activity.type] || Clock
            return (
              <div key={activity.id} className="p-4 flex gap-4 hover:bg-[var(--color-bg-subtle)] transition-colors group">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", TYPE_COLORS[activity.type] || 'text-gray-500 bg-gray-50')}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                        {activity.title}
                      </p>
                      <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                        {activity.description}
                      </p>
                    </div>
                    <span className="text-[10px] text-[var(--color-text-tertiary)] font-medium whitespace-nowrap bg-gray-100 px-1.5 py-0.5 rounded uppercase">
                      {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3">
                    {activity.owner && (
                      <div className="flex items-center gap-1.5">
                        {activity.owner.image ? (
                          <img src={activity.owner.image} alt="" className="w-4 h-4 rounded-full" />
                        ) : (
                          <div className="w-4 h-4 rounded-full bg-gray-100 flex items-center justify-center text-[8px] font-bold">
                            {activity.owner.name?.[0] || 'U'}
                          </div>
                        )}
                        <span className="text-[10px] text-[var(--color-text-secondary)]">{activity.owner.name || 'Unknown User'}</span>
                      </div>
                    )}
                    
                    {activity.contact && (
                      <Link href={`/dashboard/contacts/${activity.contact.id}`} className="text-[10px] text-[var(--color-brand-accent)] hover:underline flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {activity.contact.firstName} {activity.contact.lastName}
                      </Link>
                    )}
                    
                    {activity.company && (
                      <Link href={`/dashboard/companies/${activity.company.id}`} className="text-[10px] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:underline flex items-center gap-1">
                        <Building2 className="w-3 h-3" />
                        {activity.company.name}
                      </Link>
                    )}

                    {activity.deal && (
                      <Link href={`/dashboard/deals?id=${activity.deal.id}`} className="text-[10px] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:underline flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        {activity.deal.title}
                      </Link>
                    )}

                    {activity.project && (
                      <Link href={`/dashboard/projects/${activity.project.id}`} className="text-[10px] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:underline flex items-center gap-1">
                        <FolderKanban className="w-3 h-3" />
                        {activity.project.name}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 bg-[var(--color-bg-surface)] rounded-2xl border border-dashed border-[var(--color-border-default)]">
          <History className="w-12 h-12 text-[var(--color-text-tertiary)] mb-4" />
          <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">No activities yet</h3>
          <p className="text-[var(--color-text-tertiary)] text-sm max-w-xs text-center mt-1">
            Activities will appear here as you manage your contacts, deals, and projects.
          </p>
        </div>
      )}
    </div>
  )
}
