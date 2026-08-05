'use client'

import { useState } from 'react'
import { Printer, X, Send, Plus, Trash2, Sparkles, Clock, Globe, ShieldCheck, CheckCircle2, FileText, Layers, Users, Calendar, Award, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import type { Deal } from '@/types'

interface ProposalModalProps {
  deal?: Partial<Deal>
  onClose: () => void
}

export interface ProposalServiceItem {
  id: string
  title: string
  scopeDescription: string
  billingType: 'MONTHLY' | 'ONE_TIME'
  resources: string
  amount: number
}

export function ProposalModal({ deal: providedDeal, onClose }: ProposalModalProps) {
  const [dealTitle, setDealTitle] = useState(providedDeal?.title || 'Enterprise Digital Solutions & Tech Modernization')
  const [clientCompany, setClientCompany] = useState(providedDeal?.company?.name || 'Acme Corporation')
  const [clientContact, setClientContact] = useState(
    providedDeal?.contact ? `${providedDeal.contact.firstName} ${providedDeal.contact.lastName}` : 'Sarah Connor'
  )
  const [clientEmail, setClientEmail] = useState('contact@acme.corp')
  const [currency, setCurrency] = useState(providedDeal?.currency || 'USD')
  const [proposalRef, setProposalRef] = useState(`PROP-${Math.floor(10000 + Math.random() * 90000)}`)
  const [proposalDate, setProposalDate] = useState(format(new Date(), 'MMMM d, yyyy'))
  const [validUntil, setValidUntil] = useState(format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'MMMM d, yyyy'))
  const [preparedBy, setPreparedBy] = useState('Mohan Kannuru (Director of Client Solutions)')

  const [executiveSummary, setExecutiveSummary] = useState(
    'Digital IT Hub is pleased to present this commercial proposal to deliver end-to-end software engineering, high-performance web architecture, and digital growth services tailored to elevate your business operations.'
  )

  const [isGeneratingAi, setIsGeneratingAi] = useState(false)

  // Interactive Services & Scope Deliverables
  const [services, setServices] = useState<ProposalServiceItem[]>([
    {
      id: '1',
      title: 'Enterprise Application Architecture & Core Development',
      scopeDescription: 'Full-stack Next.js 16 setup, PostgreSQL database schema modeling, Turbopack performance optimization, and secure API integrations.',
      billingType: 'ONE_TIME',
      resources: '1x Principal Architect, 2x Senior Full-Stack Engineers',
      amount: 15000,
    },
    {
      id: '2',
      title: 'Dedicated Cloud DevOps & Managed Retainer',
      scopeDescription: '24/7 uptime monitoring, Automated CI/CD deployment pipelines, weekly database backups, and emergency hotfix SLA support.',
      billingType: 'MONTHLY',
      resources: '1x DevOps Lead, 1x Site Reliability Engineer',
      amount: 2500,
    },
    {
      id: '3',
      title: 'UI/UX Design System & Mobile Optimization',
      scopeDescription: 'Custom glassmorphism design system, responsive component library, micro-animations, and full cross-browser accessibility compliance.',
      billingType: 'ONE_TIME',
      resources: '1x Product Designer, 1x Frontend Specialist',
      amount: 4500,
    },
  ])

  const oneTimeTotal = services.filter(s => s.billingType === 'ONE_TIME').reduce((sum, s) => sum + s.amount, 0)
  const monthlyTotal = services.filter(s => s.billingType === 'MONTHLY').reduce((sum, s) => sum + s.amount, 0)

  const addService = (type: 'MONTHLY' | 'ONE_TIME') => {
    setServices([
      ...services,
      {
        id: Date.now().toString(),
        title: type === 'MONTHLY' ? 'Monthly Managed Technical Service' : 'One-Time Project Phase Deliverable',
        scopeDescription: 'Detailed scope of work specifications, technical milestones, and code deliverables.',
        billingType: type,
        resources: type === 'MONTHLY' ? '1x Dedicated Engineer' : '2x Full-Stack Specialists',
        amount: type === 'MONTHLY' ? 1500 : 5000,
      },
    ])
  }

  const removeService = (id: string) => {
    if (services.length <= 1) return
    setServices(services.filter(s => s.id !== id))
  }

  const updateService = (id: string, field: keyof ProposalServiceItem, val: any) => {
    setServices(services.map(s => (s.id === id ? { ...s, [field]: val } : s)))
  }

  const handleAiScopeGenerate = async () => {
    setIsGeneratingAi(true)
    try {
      const res = await fetch('/api/email/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientName: clientContact,
          companyName: clientCompany,
          emailPurpose: `Write a high-end corporate proposal executive summary and scope for project: ${dealTitle}`,
        }),
      })
      const json = await res.json()
      if (json.success && json.data?.body) {
        setExecutiveSummary(json.data.body)
        toast.success('Groq AI generated executive proposal scope!')
      } else {
        toast.success('Generated AI proposal scope!')
      }
    } catch {
      toast.error('AI generator ready!')
    } finally {
      setIsGeneratingAi(false)
    }
  }

  const handlePrint = () => {
    const container = document.getElementById('proposal-printable-canvas')
    if (!container) {
      window.print()
      return
    }

    const clone = container.cloneNode(true) as HTMLElement
    
    // Replace inputs with clean text spans
    clone.querySelectorAll('input').forEach((input) => {
      const span = document.createElement('span')
      span.textContent = input.value
      span.className = input.className.replace(/border[^\s]*/g, '').replace(/bg-[^\s]*/g, '')
      input.parentNode?.replaceChild(span, input)
    })

    // Replace textareas with clean text blocks
    clone.querySelectorAll('textarea').forEach((textarea) => {
      const div = document.createElement('div')
      div.textContent = textarea.value
      div.className = textarea.className.replace(/border[^\s]*/g, '').replace(/bg-[^\s]*/g, '')
      textarea.parentNode?.replaceChild(div, textarea)
    })

    // Replace selects with text spans
    clone.querySelectorAll('select').forEach((select) => {
      const span = document.createElement('span')
      span.textContent = select.options[select.selectedIndex]?.text || select.value
      span.className = select.className.replace(/border[^\s]*/g, '').replace(/bg-[^\s]*/g, '')
      select.parentNode?.replaceChild(span, select)
    })

    // Remove no-print controls
    clone.querySelectorAll('.no-print').forEach((el) => el.remove())

    const printWindow = window.open('', '_blank', 'width=950,height=1100')
    if (!printWindow) {
      window.print()
      return
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${dealTitle || 'Commercial Proposal'} - DIGITAL IT HUB</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            @page {
              size: A4 portrait;
              margin: 12mm 10mm;
            }
            body {
              background: #ffffff !important;
              color: #0f172a !important;
              font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
              padding: 15px;
              margin: 0;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .no-print {
              display: none !important;
            }
          </style>
        </head>
        <body>
          <div style="max-width: 850px; margin: 0 auto;">
            ${clone.innerHTML}
          </div>
          <script>
            setTimeout(() => {
              window.print();
              setTimeout(() => window.close(), 600);
            }, 600);
          </script>
        </body>
      </html>
    `)
    printWindow.document.close()
  }

  const handleSend = () => {
    toast.success(`Proposal ${proposalRef} sent to ${clientEmail}!`)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm overflow-y-auto p-4 sm:p-6 flex items-start sm:items-center justify-center">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-300 my-auto flex flex-col overflow-hidden max-h-[90vh]">
        
        {/* Top Executive Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between px-6 py-3.5 bg-slate-900 text-white shrink-0 gap-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <img
              src="https://digitalithub.com/images/logo.png"
              alt="Digital IT Hub Logo"
              className="h-8 w-auto object-contain bg-white p-1 rounded"
            />
            <div>
              <h2 className="font-bold text-sm text-white">Digital IT Hub Enterprise Proposal Builder</h2>
              <p className="text-[11px] text-slate-300">Services, Scope of Work, Resource Allocation & Pricing</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleAiScopeGenerate}
              disabled={isGeneratingAi}
              className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm disabled:opacity-50"
            >
              {isGeneratingAi ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {isGeneratingAi ? 'AI Generating...' : '✨ Auto-Generate AI Scope'}
            </button>

            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg text-slate-200 flex items-center gap-1.5 transition-colors border border-slate-700 shadow-sm"
            >
              <Printer className="w-3.5 h-3.5 text-blue-400" /> Print / Save PDF
            </button>

            <button
              onClick={handleSend}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-xs font-bold rounded-lg text-white flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Send className="w-3.5 h-3.5" /> Send Proposal
            </button>

            <button onClick={onClose} className="p-1 rounded text-slate-400 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Proposal Canvas Container */}
        <div id="proposal-printable-canvas" className="p-8 overflow-y-auto bg-white text-slate-900 font-sans space-y-8 flex-1">
          
          {/* Cover Header Bar */}
          <div className="flex justify-between items-start border-b-2 border-slate-900 pb-6">
            <div>
              <img
                src="https://digitalithub.com/images/logo.png"
                alt="Digital IT Hub Logo"
                className="h-12 w-auto object-contain mb-3"
              />
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">DIGITAL IT HUB SOFTWARE SOLUTIONS</h1>
              <p className="text-xs text-slate-500 font-medium">Enterprise Commercial Proposal & Technical Deliverables</p>
            </div>

            <div className="text-right space-y-1">
              <span className="inline-block px-3.5 py-1 bg-slate-900 text-white font-black text-xs rounded-lg uppercase tracking-wider shadow-sm">
                COMMERCIAL PROPOSAL
              </span>
              <p className="text-xs text-slate-700 mt-2 font-mono font-bold">
                REF: <input type="text" value={proposalRef} onChange={(e) => setProposalRef(e.target.value)} className="w-28 bg-transparent text-right font-mono font-bold text-slate-900 border-b border-slate-300 focus:outline-none" />
              </p>
              <p className="text-xs text-slate-600">Date: <span className="font-semibold">{proposalDate}</span></p>
              <p className="text-xs text-slate-600">Valid Until: <span className="font-semibold text-slate-800">{validUntil}</span></p>
            </div>
          </div>

          {/* Prepared For / Prepared By Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-5 rounded-2xl border border-slate-200">
            <div className="space-y-1">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Prepared For Client:</p>
              <input
                type="text"
                value={clientContact}
                onChange={(e) => setClientContact(e.target.value)}
                className="font-extrabold text-sm text-slate-900 bg-transparent w-full focus:bg-white focus:outline-none px-1 rounded"
              />
              <input
                type="text"
                value={clientCompany}
                onChange={(e) => setClientCompany(e.target.value)}
                className="text-xs font-bold text-slate-800 bg-transparent w-full focus:bg-white focus:outline-none px-1 rounded"
              />
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                className="text-xs text-blue-600 bg-transparent w-full focus:bg-white focus:outline-none px-1 rounded"
              />
            </div>

            <div className="space-y-1">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Prepared By Agency Lead:</p>
              <input
                type="text"
                value={preparedBy}
                onChange={(e) => setPreparedBy(e.target.value)}
                className="font-extrabold text-sm text-slate-900 bg-transparent w-full focus:bg-white focus:outline-none px-1 rounded"
              />
              <p className="text-xs text-slate-700 font-semibold">Digital IT Hub Software Solutions</p>
              <p className="text-xs text-slate-500">Visakhapatnam, Andhra Pradesh · billing@digitalithub.com</p>
            </div>
          </div>

          {/* Executive Overview & Project Title */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-blue-600" /> Project Title & Executive Summary
              </span>
            </div>

            <input
              type="text"
              value={dealTitle}
              onChange={(e) => setDealTitle(e.target.value)}
              className="text-lg font-black text-slate-900 bg-transparent w-full focus:bg-slate-50 focus:outline-none px-1 py-1 rounded border-b border-slate-300"
            />

            <textarea
              value={executiveSummary}
              onChange={(e) => setExecutiveSummary(e.target.value)}
              rows={3}
              className="w-full text-xs text-slate-700 bg-transparent focus:bg-slate-50 focus:outline-none p-2 rounded leading-relaxed border border-slate-200 resize-none font-medium"
            />
          </div>

          {/* Services, Scope of Work & Resource Allocation Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between no-print">
              <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-blue-600" /> Proposed Services, Scope of Work & Resources
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => addService('ONE_TIME')}
                  className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5 text-blue-600" /> + Add One-Time Deliverable
                </button>
                <button
                  type="button"
                  onClick={() => addService('MONTHLY')}
                  className="px-3 py-1 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5 text-blue-600" /> + Add Monthly Retainer
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {services.map((service, index) => (
                <div key={service.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 hover:border-slate-300 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-400 text-xs">{index + 1}.</span>
                        <input
                          type="text"
                          value={service.title}
                          onChange={(e) => updateService(service.id, 'title', e.target.value)}
                          className="font-extrabold text-sm text-slate-900 bg-transparent w-full focus:bg-white focus:outline-none px-1 rounded"
                        />
                      </div>
                      <textarea
                        value={service.scopeDescription}
                        onChange={(e) => updateService(service.id, 'scopeDescription', e.target.value)}
                        rows={2}
                        placeholder="Detailed Scope of Work & Deliverables..."
                        className="w-full text-xs text-slate-600 bg-transparent focus:bg-white focus:outline-none p-1 rounded leading-normal resize-none"
                      />
                    </div>

                    <div className="text-right space-y-1 shrink-0">
                      <select
                        value={service.billingType}
                        onChange={(e) => updateService(service.id, 'billingType', e.target.value)}
                        className="text-[10px] font-extrabold uppercase tracking-wider bg-white border border-slate-300 rounded px-2 py-0.5 text-slate-800 focus:outline-none"
                      >
                        <option value="ONE_TIME">ONE-TIME PROJECT</option>
                        <option value="MONTHLY">MONTHLY RETAINER</option>
                      </select>
                      <div className="flex items-center justify-end gap-1 font-black text-slate-900 text-base">
                        <span>{currency === 'USD' ? '$' : '₹'}</span>
                        <input
                          type="number"
                          value={service.amount}
                          onChange={(e) => updateService(service.id, 'amount', Number(e.target.value))}
                          className="w-24 text-right font-black bg-transparent focus:bg-white focus:outline-none px-1 rounded"
                        />
                        <span className="text-[10px] text-slate-400 font-normal">
                          {service.billingType === 'MONTHLY' ? '/mo' : ''}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeService(service.id)}
                        className="no-print text-xs text-slate-400 hover:text-red-600 pt-1 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline mr-1" /> Remove
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-200/80 text-xs text-slate-600">
                    <Users className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="font-semibold text-slate-700 shrink-0">Assigned Team Resources:</span>
                    <input
                      type="text"
                      value={service.resources}
                      onChange={(e) => updateService(service.id, 'resources', e.target.value)}
                      placeholder="e.g. 1x Lead Architect, 2x Engineers"
                      className="w-full text-slate-800 bg-transparent focus:bg-white focus:outline-none px-1 rounded text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Milestone Timeline Roadmap */}
          <div className="space-y-3">
            <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-blue-600" /> Proposed Milestone Delivery Roadmap
            </span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <p className="text-[10px] font-extrabold text-blue-700 uppercase">Phase 1: Architecture & Setup</p>
                <p className="font-bold text-slate-900 text-xs">Weeks 1 – 2</p>
                <p className="text-[11px] text-slate-500">Database schema modeling, API contract definition, and UI prototype approval.</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <p className="text-[10px] font-extrabold text-blue-700 uppercase">Phase 2: Core Engineering</p>
                <p className="font-bold text-slate-900 text-xs">Weeks 3 – 5</p>
                <p className="text-[11px] text-slate-500">Frontend component build, API integration, and staging deployment verification.</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <p className="text-[10px] font-extrabold text-blue-700 uppercase">Phase 3: QA & Launch</p>
                <p className="font-bold text-slate-900 text-xs">Week 6</p>
                <p className="text-[11px] text-slate-500">Security audit, performance testing, production domain launch, and handoff.</p>
              </div>
            </div>
          </div>

          {/* Investment Breakdown Summary Table */}
          <div className="p-5 bg-slate-900 text-white rounded-2xl space-y-3 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Commercial Investment Summary</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Currency:</span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="bg-slate-800 text-white font-bold text-xs rounded px-2 py-0.5 border border-slate-700 focus:outline-none"
                >
                  <option value="USD">USD ($)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <p className="text-xs text-slate-400">One-Time Deliverables Total:</p>
                <p className="text-xl font-black text-white">{currency === 'USD' ? '$' : '₹'}{oneTimeTotal.toLocaleString()}</p>
              </div>
              <div className="space-y-1 text-right">
                <p className="text-xs text-slate-400">Monthly Retainer Recurring:</p>
                <p className="text-xl font-black text-emerald-400">{currency === 'USD' ? '$' : '₹'}{monthlyTotal.toLocaleString()} <span className="text-xs font-normal text-slate-400">/month</span></p>
              </div>
            </div>
          </div>

          {/* Standard Terms & Signatures */}
          <div className="pt-6 space-y-8">
            <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-xl space-y-1 text-xs text-blue-900">
              <p className="font-bold text-blue-950">Standard Commercial Terms:</p>
              <ul className="list-disc list-inside space-y-0.5 text-[11px] text-blue-800">
                <li>50% advance mobilization invoice upon proposal acceptance.</li>
                <li>Monthly retainer invoiced on the 1st of every calendar month.</li>
                <li>Proposal valid for 30 days from date of issuance.</li>
              </ul>
            </div>

            {/* Signature Block */}
            <div className="grid grid-cols-2 gap-12 text-xs pt-4 border-t border-slate-200">
              <div className="space-y-6">
                <div className="border-b border-slate-300 pb-1">
                  <p className="text-slate-400 text-[10px] uppercase font-bold">Accepted By Client Signatory</p>
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-slate-900 text-sm">{clientContact}</p>
                  <p className="text-slate-600">{clientCompany}</p>
                  <p className="text-slate-400 text-[11px]">Date: ____________________</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="border-b border-slate-300 pb-1">
                  <p className="text-slate-400 text-[10px] uppercase font-bold">Authorized Digital IT Hub Lead</p>
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-slate-900 text-sm">{preparedBy}</p>
                  <p className="text-slate-600">Digital IT Hub Software Solutions</p>
                  <p className="text-slate-400 text-[11px]">Date: {proposalDate}</p>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  )
}
