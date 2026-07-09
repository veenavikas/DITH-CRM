'use client'

import { useState } from 'react'
import { User, Search, Plus, Filter, Download, MoreHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import { ContactForm } from '@/components/contacts/ContactForm'
import type { ContactInput } from '@/lib/validations'
import { cn } from '@/lib/utils'

const INITIAL_CONTACTS = [
  { id: '1', name: 'John Doe', email: 'john@acme.com', phone: '+1 234 567 8900', title: 'CEO', company: 'Acme Corp', status: 'NEW', lastContacted: 'Oct 24, 2023' },
  { id: '2', name: 'Jane Smith', email: 'jane@globex.com', phone: '+1 987 654 3210', title: 'CTO', company: 'Globex Inc', status: 'QUALIFIED', lastContacted: 'Oct 23, 2023' },
  { id: '3', name: 'Peter Gibbons', email: 'peter@initech.com', phone: '+1 555 123 4567', title: 'Developer', company: 'Initech', status: 'CONTACTED', lastContacted: 'Oct 21, 2023' },
  { id: '4', name: 'Alice Abernathy', email: 'alice@umbrella.com', phone: '+1 555 987 6543', title: 'Head of Security', company: 'Umbrella Corp', status: 'LOST', lastContacted: 'Oct 20, 2023' },
  { id: '5', name: 'William Bell', email: 'william@massive.com', phone: '+1 555 555 5555', title: 'Founder', company: 'Massive Dynamic', status: 'NEW', lastContacted: 'Oct 19, 2023' },
]

export default function ContactsPage() {
  const [showForm, setShowForm] = useState(false)
  const [contacts, setContacts] = useState(INITIAL_CONTACTS)
  const [selectedContacts, setSelectedContacts] = useState<Set<string>>(new Set())

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedContacts(new Set(contacts.map(c => c.id)))
    } else {
      setSelectedContacts(new Set())
    }
  }

  const handleSelectOne = (id: string) => {
    const next = new Set(selectedContacts)
    if (next.has(id)) {
      next.delete(id)
    } else {
      next.add(id)
    }
    setSelectedContacts(next)
  }

  const onSubmit = async (data: ContactInput) => {
    const newContact = {
      id: Math.random().toString(),
      name: `${data.firstName} ${data.lastName}`,
      email: data.email,
      phone: data.phone || 'N/A',
      title: data.title || 'N/A',
      company: 'Unknown', // Mock
      status: data.leadStatus,
      lastContacted: 'Just now'
    }
    setContacts([newContact, ...contacts])
    toast.success('Contact created successfully')
    setShowForm(false)
  }

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-text-primary)] tracking-tight">Contacts</h1>
          <p className="text-[var(--color-text-secondary)] text-[13px] mt-0.5">Manage your rolodex and relationships.</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => toast('Importing contacts (Mock)')}
            className="h-8 px-3 flex items-center gap-1.5 text-[13px] font-medium rounded border border-[var(--color-border-default)] bg-white text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] transition-colors shadow-sm"
          >
            Import
          </button>
          <button 
            onClick={() => toast('Exporting contacts (Mock)')}
            className="h-8 px-3 flex items-center gap-1.5 text-[13px] font-medium rounded border border-[var(--color-border-default)] bg-white text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5" /> Export
          </button>
          <button 
            onClick={() => setShowForm(true)}
            className="h-8 px-3 flex items-center gap-1.5 text-[13px] font-medium rounded bg-[var(--color-brand-primary)] text-white hover:bg-slate-800 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> New Contact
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
              <h2 className="font-semibold text-[var(--color-text-primary)]">New Contact</h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 p-6 overflow-y-auto">
              <ContactForm
                onSubmit={onSubmit}
                onCancel={() => setShowForm(false)}
                isLoading={false}
              />
            </div>
          </div>
        </div>
      )}

      {/* Enterprise Data Table Area */}
      <div className="flex-1 bg-white rounded border border-[var(--color-border-default)] shadow-sm flex flex-col overflow-hidden">
        
        {/* Toolbar */}
        <div className="px-3 py-2 border-b border-[var(--color-border-default)] flex items-center justify-between bg-[var(--color-bg-base)]">
          <div className="flex items-center gap-2">
            {selectedContacts.size > 0 && (
              <span className="text-xs font-medium text-[var(--color-brand-accent)] bg-blue-50 px-2 py-1 rounded">
                {selectedContacts.size} selected
              </span>
            )}
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
              <input type="text" placeholder="Search contacts..." className="w-full pl-8 pr-3 py-1.5 text-[13px] border border-[var(--color-border-default)] rounded bg-white focus:outline-none focus:border-[var(--color-brand-accent)] transition-colors" />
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
                    checked={contacts.length > 0 && selectedContacts.size === contacts.length}
                    onChange={handleSelectAll}
                  />
                </th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Contacted</th>
                <th className="px-4 py-3 w-[40px]"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-default)]">
              {contacts.map((contact) => {
                const isSelected = selectedContacts.has(contact.id)
                return (
                  <tr 
                    key={contact.id} 
                    className={cn(
                      "hover:bg-[var(--color-bg-base)] transition-colors group cursor-default",
                      isSelected && "bg-blue-50/50"
                    )}
                  >
                    <td className="px-4 py-2">
                      <input 
                        type="checkbox" 
                        className="rounded border-[var(--color-border-default)] text-[var(--color-brand-accent)] focus:ring-[var(--color-brand-accent)]" 
                        checked={isSelected}
                        onChange={() => handleSelectOne(contact.id)}
                      />
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
                          <User className="w-3.5 h-3.5 text-slate-500" />
                        </div>
                        <span className="text-[13px] font-medium text-[var(--color-text-primary)]">{contact.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2 text-[13px] text-[var(--color-text-secondary)]">{contact.title}</td>
                    <td className="px-4 py-2 text-[13px] font-medium text-[var(--color-brand-accent)] hover:underline cursor-pointer">{contact.company}</td>
                    <td className="px-4 py-2 text-[13px] text-[var(--color-text-secondary)]">{contact.email}</td>
                    <td className="px-4 py-2 text-[13px] text-[var(--color-text-secondary)]">{contact.phone}</td>
                    <td className="px-4 py-2">
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[11px] font-semibold border",
                        contact.status === 'NEW' ? "bg-blue-50 text-blue-700 border-blue-200" :
                        contact.status === 'QUALIFIED' ? "bg-green-50 text-green-700 border-green-200" :
                        contact.status === 'LOST' ? "bg-red-50 text-red-700 border-red-200" :
                        "bg-gray-50 text-gray-700 border-gray-200"
                      )}>
                        {contact.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-[12px] text-[var(--color-text-tertiary)]">{contact.lastContacted}</td>
                    <td className="px-4 py-2">
                      <button 
                        onClick={() => toast('Actions opened (Mock)')}
                        className="p-1 rounded text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-border-default)] opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <MoreHorizontal className="w-4 h-4" />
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
          <span>Showing 1 to {contacts.length} of {contacts.length} contacts</span>
          <div className="flex items-center gap-1">
            <button className="px-2 py-1 rounded border border-[var(--color-border-default)] hover:bg-[var(--color-bg-subtle)] disabled:opacity-50" disabled>Previous</button>
            <button className="px-2 py-1 rounded border border-[var(--color-border-default)] hover:bg-[var(--color-bg-subtle)] disabled:opacity-50" disabled>Next</button>
          </div>
        </div>
      </div>
    </div>
  )
}
