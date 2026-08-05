import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { TrendingUp, Users, Building2, Calendar, Sparkles, ArrowRight, ShieldAlert, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'

async function getStats() {
  try {
    const [contactsCount, dealsCount, companiesCount, activeProjectsCount, wonDeals, retainers, recentActivities] = await Promise.all([
      prisma.contact.count(),
      prisma.deal.count(),
      prisma.company.count(),
      prisma.project.count({ where: { status: 'ACTIVE' } }),
      prisma.deal.findMany({
        where: { stage: 'CLOSED_WON' },
        select: { value: true },
      }),
      prisma.project.findMany({
        where: { type: 'RETAINER', status: 'ACTIVE' },
        select: { retainerAmount: true },
      }),
      prisma.activity.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          owner: { select: { name: true, image: true } },
        },
      }),
    ])

    const totalWonRevenue = wonDeals.reduce((sum, d) => sum + (d.value || 0), 0)
    const totalMRR = retainers.reduce((sum, r) => sum + (r.retainerAmount || 0), 0)

    return {
      contacts: contactsCount,
      deals: dealsCount,
      companies: companiesCount,
      activeProjects: activeProjectsCount,
      revenue: totalWonRevenue,
      mrr: totalMRR,
      recentActivities,
    }
  } catch (err) {
    console.error('[getStats failed]', err)
    return {
      contacts: 0,
      deals: 0,
      companies: 0,
      activeProjects: 0,
      revenue: 0,
      mrr: 0,
      recentActivities: [],
    }
  }
}

export default async function DashboardPage() {
  const session = await auth()
  const stats = await getStats()

  return (
    <div className="space-y-4 h-full flex flex-col">
      {/* Top Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-text-primary)] tracking-tight">
            Command Center
          </h1>
          <p className="text-[var(--color-text-secondary)] text-[12px] mt-0.5">
            Welcome back, {session?.user?.name || 'Admin'}. Here is your live business snapshot.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/dashboard/retainers" className="h-7 px-3 flex items-center gap-1.5 text-[12px] font-semibold rounded border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors shadow-sm">
            <ShieldAlert className="w-3.5 h-3.5" /> Retainer Health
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
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-200 text-blue-800 uppercase tracking-wider">Active</span>
          </h2>
          <p className="text-[12px] text-blue-800/80 mt-1 leading-relaxed max-w-3xl">
            You currently have <strong>{stats.deals} active deals</strong> in pipeline and <strong>₹{stats.mrr.toLocaleString('en-IN')}/mo</strong> in monthly retainer MRR. Use the AI Email Copilot on contact profiles to follow up on high-score leads.
          </p>
          <div className="mt-3 flex gap-2">
            <Link href="/dashboard/contacts" className="h-7 px-3 flex items-center gap-1.5 text-[11px] font-semibold rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50 transition-colors shadow-sm">
              View Scored Leads
            </Link>
            <Link href="/dashboard/retainers" className="h-7 px-3 flex items-center gap-1.5 text-[11px] font-semibold rounded bg-transparent text-blue-700 hover:bg-blue-100/50 transition-colors">
              Check Retainer MRR <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        <StatCard
          title="Total Deals"
          value={stats.deals.toString()}
          icon={<TrendingUp className="w-3.5 h-3.5" />}
          trend="Active"
          trendType="up"
        />
        <StatCard
          title="Retainer MRR"
          value={`₹${stats.mrr.toLocaleString('en-IN')}`}
          icon={<ShieldAlert className="w-3.5 h-3.5 text-blue-600" />}
          trend="Monthly"
          trendType="up"
        />
        <StatCard
          title="Contacts"
          value={stats.contacts.toString()}
          icon={<Users className="w-3.5 h-3.5" />}
          trend="Database"
          trendType="neutral"
        />
        <StatCard
          title="Active Projects"
          value={stats.activeProjects.toString()}
          icon={<Calendar className="w-3.5 h-3.5" />}
          trend="In Delivery"
          trendType="neutral"
        />
      </div>

      {/* Main Grid: Retainer Snapshot + Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 flex-1 min-h-0">
        {/* Retainer Health Banner Widget */}
        <div className="lg:col-span-2 bg-white rounded border border-[var(--color-border-default)] shadow-sm flex flex-col min-h-0">
          <div className="flex items-center justify-between p-3 border-b border-[var(--color-border-default)] shrink-0 bg-[var(--color-bg-base)]">
            <h3 className="font-semibold text-[13px] text-[var(--color-text-primary)]">Agency Retainer Health Overview</h3>
            <Link href="/dashboard/retainers" className="text-[11px] font-semibold text-[var(--color-brand-accent)] hover:underline">
              View Full Retainer Board →
            </Link>
          </div>
          <div className="flex-1 p-5 flex flex-col justify-center bg-gradient-to-br from-slate-50 to-blue-50/30">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-slate-500 font-medium">Current Monthly Recurring Revenue</p>
                <p className="text-3xl font-extrabold text-slate-900 mt-1">₹{stats.mrr.toLocaleString('en-IN')}</p>
              </div>
              <div className="px-3 py-1.5 bg-green-100 text-green-800 rounded-lg text-xs font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-600" /> Agency Engine Operational
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
              Track retainer renewals, billable days, and client health scores directly from your dedicated Retainer Health portal.
            </p>
            <div className="mt-4">
              <Link
                href="/dashboard/retainers"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                Open Retainer & MRR Dashboard <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
        
        {/* Activity feed */}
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
                          {activity.owner?.name?.[0] || 'U'}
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
