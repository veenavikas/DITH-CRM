'use client'

import { useState } from 'react'
import { Target, Search, Plus, Filter, Download, MoreHorizontal, ChevronDown, Check, CheckCircle2, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import { LeadForm, type LeadInput } from '@/components/leads/LeadForm'
import { ImportLeadsModal, type ParsedLead } from '@/components/leads/ImportLeadsModal'
import { AiLeadPanel, type AILeadData } from '@/components/leads/AiLeadPanel'
import { LeadConvertModal } from '@/components/leads/LeadConvertModal'
import { cn } from '@/lib/utils'

const INITIAL_LEADS = [
  { id: '1', name: 'Acme Corporation', contact: 'John Doe', email: 'john@acme.com', status: 'NEW', source: 'Website', score: 85, date: 'Oct 24, 2023' },
  { id: '2', name: 'Globex Inc', contact: 'Jane Smith', email: 'jane@globex.com', status: 'CONTACTED', source: 'Referral', score: 72, date: 'Oct 23, 2023' },
  { id: '3', name: 'Initech', contact: 'Peter Gibbons', email: 'peter@initech.com', status: 'QUALIFIED', source: 'LinkedIn', score: 91, date: 'Oct 21, 2023' },
  { id: '4', name: 'Umbrella Corp', contact: 'Alice Abernathy', email: 'alice@umbrella.com', status: 'NEW', source: 'Cold Call', score: 45, date: 'Oct 20, 2023' },
  { id: '5', name: 'Massive Dynamic', contact: 'William Bell', email: 'william@massive.com', status: 'LOST', source: 'Event', score: 12, date: 'Oct 19, 2023' },
]

export default function LeadsPage() {
  const [showForm, setShowForm] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)
  const [activeAiLead, setActiveAiLead] = useState<AILeadData | null>(null)
  const [convertLead, setConvertLead] = useState<any | null>(null)
  const [leads, setLeads] = useState(INITIAL_LEADS)
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set())

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedLeads(new Set(leads.map(l => l.id)))
    } else {
      setSelectedLeads(new Set())
    }
  }

  const handleSelectOne = (id: string) => {
    const next = new Set(selectedLeads)
    if (next.has(id)) {
      next.delete(id)
    } else {
      next.add(id)
    }
    setSelectedLeads(next)
  }

  const onSubmit = (data: LeadInput) => {
    const newLead = {
      id: Math.random().toString(),
      name: data.name,
      contact: data.contact,
      email: data.email,
      status: data.status,
      source: data.source,
      score: Math.floor(Math.random() * 100),
      date: 'Just now'
    }
    setLeads([newLead, ...leads])
    toast.success('Lead created successfully')
    setShowForm(false)
  }

  const handleImport = (importedLeads: ParsedLead[]) => {
    setLeads([...importedLeads, ...leads])
    setShowImportModal(false)
    toast.success(`Successfully imported ${importedLeads.length} leads!`)
  }

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-text-primary)] tracking-tight">Leads</h1>
          <p className="text-[var(--color-text-secondary)] text-[13px] mt-0.5">Manage and qualify incoming leads.</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowImportModal(true)}
            className="h-8 px-3 flex items-center gap-1.5 text-[13px] font-medium rounded border border-[var(--color-border-default)] bg-white text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] transition-colors shadow-sm"
          >
            Import
          </button>
          <button 
            onClick={() => toast('Exporting leads (Mock)')}
            className="h-8 px-3 flex items-center gap-1.5 text-[13px] font-medium rounded border border-[var(--color-border-default)] bg-white text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5" /> Export
          </button>
          <button 
            onClick={() => setShowForm(true)}
            className="h-8 px-3 flex items-center gap-1.5 text-[13px] font-medium rounded bg-[var(--color-brand-primary)] text-white hover:bg-slate-800 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> New Lead
          </button>
        </div>
      </div>

      {/* Slide-over form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex">
          <button
            className="flex-1 bg-black/40"
            onClick={() => setShowForm(false)}
            aria-label="Close form"
          />
          <div className="w-full max-w-md bg-white shadow-xl flex flex-col animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between p-6 border-b border-[var(--color-border-default)]">
              <h2 className="font-semibold text-[var(--color-text-primary)]">New Lead</h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 p-6 overflow-y-auto">
              <LeadForm
                onSubmit={onSubmit}
                onCancel={() => setShowForm(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* AI Lead Copilot Slide-over */}
      {activeAiLead && (
        <div className="fixed inset-0 z-50 flex">
          <button
            className="flex-1 bg-black/40"
            onClick={() => setActiveAiLead(null)}
            aria-label="Close panel"
          />
          <div className="w-full max-w-[400px] bg-white shadow-xl flex flex-col animate-in slide-in-from-right duration-200">
            <AiLeadPanel 
              lead={activeAiLead} 
              onClose={() => setActiveAiLead(null)} 
            />
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-lg bg-white rounded-xl shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-[var(--color-border-default)] bg-white">
              <h2 className="font-semibold text-[var(--color-text-primary)]">Import Leads (CSV)</h2>
              <button
                onClick={() => setShowImportModal(false)}
                className="text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                ✕
              </button>
            </div>
            <ImportLeadsModal
              onImport={handleImport}
              onCancel={() => setShowImportModal(false)}
            />
          </div>
        </div>
      )}

      {/* Enterprise Data Table Area */}
      <div className="flex-1 bg-white rounded border border-[var(--color-border-default)] shadow-sm flex flex-col overflow-hidden">
        
        {/* Toolbar */}
        <div className="px-3 py-2 border-b border-[var(--color-border-default)] flex items-center justify-between bg-[var(--color-bg-base)]">
          <div className="flex items-center gap-2">
            {selectedLeads.size > 0 && (
              <span className="text-xs font-medium text-[var(--color-brand-accent)] bg-blue-50 px-2 py-1 rounded">
                {selectedLeads.size} selected
              </span>
            )}
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
              <input type="text" placeholder="Search leads..." className="w-full pl-8 pr-3 py-1.5 text-[13px] border border-[var(--color-border-default)] rounded bg-white focus:outline-none focus:border-[var(--color-brand-accent)] transition-colors" />
            </div>
          </div>
          <button 
            onClick={() => toast('Filters opened (Mock)')}
            className="h-7 px-2.5 flex items-center gap-1.5 text-[13px] font-medium rounded border border-[var(--color-border-default)] bg-white text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            <Filter className="w-3.5 h-3.5" /> Filter
          </button>
        </div>
        
        {/* Table Wrapper */}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="sticky top-0 z-10 bg-[var(--color-bg-base)] border-b border-[var(--color-border-default)] shadow-sm">
              <tr className="text-[11px] font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider">
                <th className="px-4 py-3 w-[40px]">
                  <input 
                    type="checkbox" 
                    className="rounded border-[var(--color-border-default)] text-[var(--color-brand-accent)] focus:ring-[var(--color-brand-accent)]" 
                    checked={leads.length > 0 && selectedLeads.size === leads.length}
                    onChange={handleSelectAll}
                  />
                </th>
                <th className="px-4 py-3">Lead Name</th>
                <th className="px-4 py-3">Contact Person</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 w-[40px]"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-default)]">
              {leads.map((lead) => {
                const isSelected = selectedLeads.has(lead.id)
                return (
                  <tr 
                    key={lead.id} 
                    onClick={() => setActiveAiLead(lead)}
                    className={cn(
                      "hover:bg-[var(--color-bg-base)] transition-colors group cursor-pointer",
                      isSelected && "bg-blue-50/50"
                    )}
                  >
                    <td className="px-4 py-2" onClick={(e) => e.stopPropagation()}>
                      <input 
                        type="checkbox" 
                        className="rounded border-[var(--color-border-default)] text-[var(--color-brand-accent)] focus:ring-[var(--color-brand-accent)]" 
                        checked={isSelected}
                        onChange={() => handleSelectOne(lead.id)}
                      />
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-[var(--color-brand-accent)]" />
                        <span className="text-[13px] font-medium text-[var(--color-text-primary)]">{lead.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2 text-[13px] text-[var(--color-text-secondary)]">{lead.contact}</td>
                    <td className="px-4 py-2 text-[13px] text-[var(--color-text-secondary)]">{lead.email}</td>
                    <td className="px-4 py-2">
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[11px] font-semibold border",
                        lead.status === 'NEW' ? "bg-blue-50 text-blue-700 border-blue-200" :
                        lead.status === 'QUALIFIED' ? "bg-green-50 text-green-700 border-green-200" :
                        lead.status === 'LOST' ? "bg-red-50 text-red-700 border-red-200" :
                        "bg-gray-50 text-gray-700 border-gray-200"
                      )}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-[13px] text-[var(--color-text-secondary)]">{lead.source}</td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-gray-100 rounded overflow-hidden border border-gray-200">
                          <div 
                            className={cn(
                              "h-full",
                              lead.score >= 80 ? "bg-green-500" :
                              lead.score >= 40 ? "bg-amber-500" : "bg-red-500"
                            )} 
                            style={{ width: `${lead.score}%` }} 
                          />
                        </div>
                        <span className="text-[11px] font-medium text-[var(--color-text-tertiary)] w-6">{lead.score}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2 text-[12px] text-[var(--color-text-tertiary)]">{lead.date}</td>
                    <td className="px-4 py-2" onClick={(e) => e.stopPropagation()}>
                      <button 
                        onClick={() => setConvertLead(lead)}
                        className="px-2 py-1 bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 rounded text-[11px] font-bold flex items-center gap-1 transition-colors"
                      >
                        <CheckCircle2 className="w-3 h-3 text-green-600" /> Convert
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        
        {/* Footer Pagination (Mock) */}
        <div className="px-4 py-3 border-t border-[var(--color-border-default)] flex items-center justify-between bg-white text-[12px] text-[var(--color-text-secondary)]">
          <span>Showing 1 to {leads.length} of {leads.length} leads</span>
          <div className="flex items-center gap-1">
            <button className="px-2 py-1 rounded border border-[var(--color-border-default)] hover:bg-[var(--color-bg-subtle)] disabled:opacity-50" disabled>Previous</button>
            <button className="px-2 py-1 rounded border border-[var(--color-border-default)] hover:bg-[var(--color-bg-subtle)] disabled:opacity-50" disabled>Next</button>
          </div>
        </div>
      </div>

      {/* Convert Lead Modal */}
      {convertLead && (
        <LeadConvertModal
          lead={convertLead}
          onClose={() => setConvertLead(null)}
          onSuccess={() => setLeads(prev => prev.filter(l => l.id !== convertLead.id))}
        />
      )}
    </div>
  )
}
