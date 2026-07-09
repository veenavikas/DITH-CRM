import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { TrendingUp, Users, Building2, Calendar, Sparkles, AlertCircle, ArrowRight } from 'lucide-react'
import Link from 'next/link'

async function getStats() {
  return {
    contacts: 145,
    deals: 24,
    companies: 48,
    activeProjects: 12,
    revenue: 1250000,
    recentActivities: [
      {
        id: '1',
        title: 'Call with Acme Corp',
        createdAt: new Date().toISOString(),
        owner: { name: 'Admin User', image: null }
      },
      {
        id: '2',
        title: 'Sent Proposal to Globex',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        owner: { name: 'Admin User', image: null }
      }
    ]
  }
}

export default async function DashboardPage() {
  const session = await auth()
  const stats = await getStats()

  return (
    <div className="space-y-4 h-full flex flex-col">
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-text-primary)] tracking-tight">
            Command Center
          </h1>
          <p className="text-[var(--color-text-secondary)] text-[12px] mt-0.5">
            Welcome back, {session?.user?.name || 'Admin'}. Here is your snapshot.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/dashboard/reports" className="h-7 px-3 flex items-center text-[12px] font-medium rounded border border-[var(--color-border-default)] bg-white text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] transition-colors shadow-sm">
            Generate Report
          </Link>
          <Link href="/dashboard/projects" className="h-7 px-3 flex items-center text-[12px] font-medium rounded bg-[var(--color-brand-primary)] text-white hover:bg-slate-800 transition-colors shadow-sm">
            New Project
          </Link>
        </div>
      </div>

      {/* AI Daily Brief */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-lg p-4 shadow-sm flex gap-4 items-start shrink-0">
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0 shadow-sm shadow-blue-200">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-[14px] font-semibold text-blue-950 flex items-center gap-2">
            AI Copilot: Daily Brief
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-200 text-blue-800 uppercase tracking-wider">Beta</span>
          </h2>
          <p className="text-[12px] text-blue-800/80 mt-1 leading-relaxed max-w-3xl">
            You have <strong>3 high-value deals</strong> idling in the Negotiation stage. Acme Corp opened your proposal yesterday but hasn't replied. I suggest sending a quick follow-up. 
          </p>
          <div className="mt-3 flex gap-2">
            <button className="h-7 px-3 flex items-center gap-1.5 text-[11px] font-semibold rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50 transition-colors shadow-sm">
              Draft Follow-up to Acme
            </button>
            <button className="h-7 px-3 flex items-center gap-1.5 text-[11px] font-semibold rounded bg-transparent text-blue-700 hover:bg-blue-100/50 transition-colors">
              View At-Risk Deals <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        <StatCard
          title="Total Deals"
          value={stats.deals.toString()}
          icon={<TrendingUp className="w-3.5 h-3.5" />}
          trend="+12%"
          trendType="up"
        />
        <StatCard
          title="Revenue (Won)"
          value={`$${stats.revenue.toLocaleString()}`}
          icon={<div className="font-bold text-[13px]">$</div>}
          trend="+8%"
          trendType="up"
        />
        <StatCard
          title="Contacts"
          value={stats.contacts.toString()}
          icon={<Users className="w-3.5 h-3.5" />}
          trend="+5%"
          trendType="up"
        />
        <StatCard
          title="Active Projects"
          value={stats.activeProjects.toString()}
          icon={<Calendar className="w-3.5 h-3.5" />}
          trend="0%"
          trendType="neutral"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 flex-1 min-h-0">
        <div className="lg:col-span-2 bg-white rounded border border-[var(--color-border-default)] shadow-sm flex flex-col min-h-0">
          <div className="flex items-center justify-between p-3 border-b border-[var(--color-border-default)] shrink-0 bg-[var(--color-bg-base)]">
            <h3 className="font-semibold text-[13px] text-[var(--color-text-primary)]">Pipeline Overview</h3>
          </div>
          <div className="flex-1 flex items-center justify-center text-[var(--color-text-tertiary)] bg-[var(--color-bg-base)]/50 p-4 min-h-[200px]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-dashed border-[var(--color-border-strong)] rounded-full mx-auto mb-3 flex items-center justify-center">
                <span className="text-[10px] font-bold uppercase">Chart</span>
              </div>
              <span className="text-[12px] font-medium">Pipeline visualization would load here.</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded border border-[var(--color-border-default)] shadow-sm flex flex-col min-h-0">
          <div className="flex items-center justify-between p-3 border-b border-[var(--color-border-default)] shrink-0 bg-[var(--color-bg-base)]">
            <h3 className="font-semibold text-[13px] text-[var(--color-text-primary)]">Recent Activities</h3>
            <Link href="/dashboard/activities" className="text-[11px] font-semibold text-[var(--color-brand-accent)] hover:underline">
              View All
            </Link>
          </div>
          <div className="flex-1 overflow-y-auto">
            <div className="divide-y divide-[var(--color-border-default)]">
              {stats.recentActivities.length > 0 ? (
                stats.recentActivities.map((activity) => (
                  <div key={activity.id} className="flex gap-2.5 items-start p-2.5 hover:bg-[var(--color-bg-base)] transition-colors group cursor-pointer">
                    <div className="w-5 h-5 mt-0.5 rounded-full bg-[var(--color-bg-base)] border border-[var(--color-border-default)] flex items-center justify-center shrink-0 overflow-hidden">
                      {activity.owner?.image ? (
                        <img src={activity.owner.image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[8px] font-bold text-[var(--color-text-secondary)]">
                          {activity.owner?.name?.[0]}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] text-[var(--color-text-primary)] font-medium truncate group-hover:text-[var(--color-brand-accent)] transition-colors">
                        {activity.title}
                      </p>
                      <p className="text-[10px] text-[var(--color-text-tertiary)] mt-0.5">
                        {new Date(activity.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-[12px] text-[var(--color-text-secondary)] p-4 text-center">No recent activities.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon, trend, trendType }: {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend: string;
  trendType: 'up' | 'down' | 'neutral'
}) {
  return (
    <div className="bg-white p-3 rounded border border-[var(--color-border-default)] shadow-sm flex flex-col hover:border-[var(--color-brand-accent)] hover:shadow-md transition-all cursor-default">
      <div className="flex items-center justify-between mb-1">
        <p className="text-[11px] font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">{title}</p>
        <div className="text-[var(--color-text-tertiary)]">
          {icon}
        </div>
      </div>
      <div className="flex items-end justify-between mt-1.5">
        <h2 className="text-[20px] font-bold text-[var(--color-text-primary)] tracking-tight leading-none">{value}</h2>
        <span className={cn(
          "text-[10px] font-bold px-1.5 py-0.5 rounded",
          trendType === 'up' ? "bg-green-50 text-green-700" :
          trendType === 'down' ? "bg-red-50 text-red-700" :
          "bg-slate-100 text-slate-700"
        )}>
          {trend}
        </span>
      </div>
    </div>
  )
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ')
}
