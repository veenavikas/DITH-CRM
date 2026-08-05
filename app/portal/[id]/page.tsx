import prisma from '@/lib/db'
import {
  FolderKanban, CheckCircle2, Clock, Calendar, Building2,
  Zap, Award, FileText, CheckSquare, MessageSquare
} from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'

interface PortalProps {
  params: Promise<{ id: string }>
}

async function getPortalProject(id: string) {
  try {
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        company: true,
        owner: { select: { name: true, email: true, image: true } },
        milestones: { orderBy: { createdAt: 'asc' } },
        deals: { select: { title: true, value: true, currency: true } },
      },
    })
    return project
  } catch (e) {
    return null
  }
}

export default async function ClientPortalPage({ params }: PortalProps) {
  const { id } = await params
  const project = await getPortalProject(id)

  if (!project) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-700">
            <FolderKanban className="w-8 h-8 text-slate-400" />
          </div>
          <h1 className="text-xl font-bold mb-2">Project Portal Not Found</h1>
          <p className="text-slate-400 text-sm">
            This client portal link may have expired or is invalid. Please contact your account manager.
          </p>
        </div>
      </div>
    )
  }

  const completedMilestones = project.milestones.filter(m => m.completed)
  const percentComplete = project.milestones.length
    ? Math.round((completedMilestones.length / project.milestones.length) * 100)
    : project.status === 'COMPLETED' ? 100 : 0

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Top Banner */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-white text-sm tracking-tight block">DITHub Client Portal</span>
              <span className="text-[11px] text-slate-400">Live Project Tracker</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold rounded-full uppercase tracking-wider">
              {project.status}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        
        {/* Project Header Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-blue-400 font-medium">
                <Building2 className="w-3.5 h-3.5" />
                {project.company?.name || 'Client Project'}
              </div>
              <h1 className="text-2xl font-bold text-white tracking-tight">{project.name}</h1>
              {project.description && (
                <p className="text-slate-400 text-sm max-w-2xl leading-relaxed">{project.description}</p>
              )}
            </div>

            {/* Account Manager Box */}
            {project.owner && (
              <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4 shrink-0 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                  {project.owner.name?.[0] || 'A'}
                </div>
                <div className="text-xs">
                  <p className="text-slate-400 font-medium">Account Lead</p>
                  <p className="text-white font-bold">{project.owner.name}</p>
                  <p className="text-blue-400 text-[11px] mt-0.5">{project.owner.email}</p>
                </div>
              </div>
            )}
          </div>

          {/* Overall Progress Bar */}
          <div className="mt-8 pt-6 border-t border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">Project Delivery Progress</span>
              <span className="text-blue-400 font-bold">{percentComplete}% Complete</span>
            </div>
            <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
                style={{ width: `${percentComplete}%` }}
              />
            </div>
          </div>
        </div>

        {/* Project Grid Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Milestones List (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-blue-400" />
                  <h2 className="text-base font-bold text-white">Project Milestones</h2>
                </div>
                <span className="text-xs text-slate-400">
                  {completedMilestones.length} of {project.milestones.length} Completed
                </span>
              </div>

              {project.milestones.length === 0 ? (
                <div className="text-center py-10 text-slate-500">
                  <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs">No milestones created yet for this project.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {project.milestones.map((m, idx) => (
                    <div
                      key={m.id}
                      className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-4 ${
                        m.completed
                          ? 'bg-slate-800/40 border-slate-700/60 text-slate-300'
                          : 'bg-slate-900 border-slate-800 text-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          m.completed ? 'bg-green-500/20 text-green-400 border border-green-500/40' : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}>
                          {m.completed ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-xs font-bold">{idx + 1}</span>}
                        </div>
                        <div>
                          <p className={`text-sm font-semibold ${m.completed ? 'line-through text-slate-400' : 'text-white'}`}>
                            {m.title}
                          </p>
                          {m.dueDate && (
                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                              <Calendar className="w-3 h-3" /> Due {format(new Date(m.dueDate), 'MMM d, yyyy')}
                            </p>
                          )}
                        </div>
                      </div>

                      <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold shrink-0 ${
                        m.completed
                          ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {m.completed ? 'Approved' : 'In Progress'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Project Details Sidebar (1 col) */}
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Project Overview</h3>
              
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between py-2 border-b border-slate-800">
                  <span className="text-slate-400">Contract Type</span>
                  <span className="font-bold text-white uppercase">{project.type.replace('_', ' ')}</span>
                </div>

                {project.startDate && (
                  <div className="flex items-center justify-between py-2 border-b border-slate-800">
                    <span className="text-slate-400">Start Date</span>
                    <span className="font-bold text-white">{format(new Date(project.startDate), 'MMM d, yyyy')}</span>
                  </div>
                )}

                {project.endDate && (
                  <div className="flex items-center justify-between py-2 border-b border-slate-800">
                    <span className="text-slate-400">Target Completion</span>
                    <span className="font-bold text-white">{format(new Date(project.endDate), 'MMM d, yyyy')}</span>
                  </div>
                )}

                {project.type === 'RETAINER' && project.retainerAmount && (
                  <div className="flex items-center justify-between py-2 border-b border-slate-800">
                    <span className="text-slate-400">Monthly Retainer</span>
                    <span className="font-bold text-green-400">{project.currency} {project.retainerAmount.toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Need Help Box */}
            <div className="bg-gradient-to-br from-blue-900/40 to-slate-900 border border-blue-800/50 rounded-2xl p-5 text-center space-y-3">
              <MessageSquare className="w-6 h-6 text-blue-400 mx-auto" />
              <h4 className="text-sm font-bold text-white">Have questions about this project?</h4>
              <p className="text-xs text-slate-400">
                Contact your account lead directly for updates, change requests, or support.
              </p>
              {project.owner?.email && (
                <a
                  href={`mailto:${project.owner.email}?subject=Question regarding ${project.name}`}
                  className="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors shadow-md shadow-blue-600/30"
                >
                  Contact Account Lead
                </a>
              )}
            </div>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        Powered by DITHub CRM Client Portal · Confidential
      </footer>
    </div>
  )
}
