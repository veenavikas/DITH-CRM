import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { TrendingUp, Users, Building2, Calendar } from 'lucide-react'
import Link from 'next/link'

async function getStats() {
  const stats = await Promise.all([
    prisma.contact.count(),
    prisma.deal.count(),
    prisma.company.count(),
    prisma.activity.count(),
    prisma.project.count({ where: { status: 'ACTIVE' } }),
    prisma.activity.findMany({
      include: {
        owner: { select: { id: true, name: true, image: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ])

  const wonDeals = await prisma.deal.aggregate({
    where: { stage: 'CLOSED_WON' },
    _sum: { value: true }
  })

  return {
    contacts: stats[0],
    deals: stats[1],
    companies: stats[2],
    activitiesCount: stats[3],
    activeProjects: stats[4],
    recentActivities: stats[5] as any[],
    revenue: wonDeals._sum.value || 0
  }
}

export default async function DashboardPage() {
  const session = await auth()
  const stats = await getStats()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
          Welcome back, {session?.user?.name || 'Admin'}
        </h1>
        <p className="text-[var(--color-text-secondary)]">
          Here is what is happening with your agency today.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Deals"
          value={stats.deals.toString()}
          icon={<TrendingUp className="w-5 h-5" />}
          trend="+12%"
          trendType="up"
        />
        <StatCard
          title="Revenue (Won)"
          value={`₹${stats.revenue.toLocaleString()}`}
          icon={<div className="text-green-600 font-bold">₹</div>}
          trend="+8%"
          trendType="up"
        />
        <StatCard
          title="Contacts"
          value={stats.contacts.toString()}
          icon={<Users className="w-5 h-5" />}
          trend="+5%"
          trendType="up"
        />
        <StatCard
          title="Active Projects"
          value={stats.activeProjects.toString()}
          icon={<Calendar className="w-5 h-5" />}
          trend="0%"
          trendType="neutral"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl border border-[var(--color-border-default)] shadow-sm">
          <h3 className="font-semibold text-lg mb-4">Pipeline Overview</h3>
          <div className="h-64 flex items-center justify-center text-[var(--color-text-tertiary)] border-2 border-dashed border-[var(--color-border-default)] rounded-lg">
            Pipeline chart placeholder
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-[var(--color-border-default)] shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg">Recent Activities</h3>
            <Link href="/dashboard/activities" className="text-xs font-medium text-[var(--color-brand-accent)] hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-6">
            {stats.recentActivities.length > 0 ? (
              stats.recentActivities.map((activity) => (
                <div key={activity.id} className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-[var(--color-bg-subtle)] flex items-center justify-center shrink-0">
                    {activity.owner?.image ? (
                      <img src={activity.owner.image} alt="" className="w-full h-full rounded-full" />
                    ) : (
                      <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-bold">
                        {activity.owner?.name?.[0]}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-[var(--color-text-primary)] font-medium leading-tight truncate">
                      {activity.title}
                    </p>
                    <p className="text-xs text-[var(--color-text-tertiary)] mt-1">
                      {new Date(activity.createdAt).toLocaleDateString()} by {activity.owner?.name}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-[var(--color-text-tertiary)] italic py-4 text-center">No activities recorded yet.</p>
            )}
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
    <div className="bg-white p-5 rounded-xl border border-[var(--color-border-default)] shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-lg bg-[var(--color-bg-subtle)] flex items-center justify-center text-[var(--color-brand-accent)]">
          {icon}
        </div>
        <span className={cn(
          "text-xs font-bold px-2 py-0.5 rounded-full",
          trendType === 'up' ? "bg-green-50 text-green-700" :
          trendType === 'down' ? "bg-red-50 text-red-700" :
          "bg-gray-100 text-gray-700"
        )}>
          {trend}
        </span>
      </div>
      <div>
        <p className="text-sm font-medium text-[var(--color-text-tertiary)]">{title}</p>
        <p className="text-2xl font-bold text-[var(--color-text-primary)] mt-1">{value}</p>
      </div>
    </div>
  )
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ')
}
