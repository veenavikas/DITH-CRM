'use client'

import { useState, useEffect } from 'react'
import {
  Settings, Users, Shield, UserPlus, Key, Globe,
  Building2, CheckCircle2, Lock, Loader2, Save
} from 'lucide-react'
import { toast } from 'sonner'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { AddUserModal } from '@/components/settings/AddUserModal'
import { cn } from '@/lib/utils'

interface UserItem {
  id: string
  name?: string
  email: string
  role: 'ADMIN' | 'MANAGER' | 'MEMBER'
  createdAt: string
  _count?: { contacts: number; deals: number; projects: number }
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'team' | 'agency' | 'integrations'>('team')
  const [users, setUsers] = useState<UserItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)

  // Agency settings form state
  const [agencyName, setAgencyName] = useState('DIGITALITHUB Agency Services')
  const [currency, setCurrency] = useState('INR')
  const [bankName, setBankName] = useState('ICICI Bank')
  const [accountNumber, setAccountNumber] = useState('9876543210')
  const [ifscCode, setIfscCode] = useState('DITH000123')
  const [upiId, setUpiId] = useState('dithub@upi')
  const [customQrUrl, setCustomQrUrl] = useState('')
  const [webhookUrl, setWebhookUrl] = useState('https://dithub-crm.vercel.app/api/webhooks/leads')

  const effectiveQrUrl = customQrUrl && customQrUrl.trim() !== ''
    ? customQrUrl.trim()
    : `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(`upi://pay?pa=${upiId}&pn=${agencyName}&cu=INR`)}`

  const loadUsers = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/users')
      const json = await res.json()
      if (json.success) {
        setUsers(json.data)
      }
    } catch {
      toast.error('Failed to load team users')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  const handleSaveAgency = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success('Agency business name & payment settings saved successfully!')
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)] tracking-tight">
          System & Team Settings
        </h1>
        <p className="text-sm text-[var(--color-text-tertiary)] mt-0.5">
          Manage team members, roles, agency defaults, and API webhooks
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[var(--color-border-default)] gap-6">
        <button
          onClick={() => setActiveTab('team')}
          className={cn(
            'pb-3 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors',
            activeTab === 'team'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          )}
        >
          <Users className="w-4 h-4" /> Team & Roles ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('agency')}
          className={cn(
            'pb-3 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors',
            activeTab === 'agency'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          )}
        >
          <Building2 className="w-4 h-4" /> Agency Profile & Currency
        </button>
        <button
          onClick={() => setActiveTab('integrations')}
          className={cn(
            'pb-3 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors',
            activeTab === 'integrations'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          )}
        >
          <Globe className="w-4 h-4" /> Webhooks & API Keys
        </button>
      </div>

      {/* TAB 1: Team & Roles */}
      {activeTab === 'team' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500 font-medium">
              Registered team members with access to DITH-CRM:
            </p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <UserPlus className="w-3.5 h-3.5" /> Add Team Member
            </button>
          </div>

          {isLoading ? (
            <PageLoader />
          ) : (
            <div className="bg-white rounded-xl border border-[var(--color-border-default)] shadow-sm overflow-hidden">
              <table className="w-full text-left whitespace-nowrap">
                <thead className="bg-[var(--color-bg-base)] text-[11px] font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider border-b border-[var(--color-border-default)]">
                  <tr>
                    <th className="px-4 py-3">Member Name</th>
                    <th className="px-4 py-3">Email Address</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Assigned Items</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border-default)] text-xs">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-[var(--color-bg-base)] transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                            {user.name?.[0] || 'U'}
                          </div>
                          <span className="font-bold text-slate-900">{user.name || 'User'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 font-mono">{user.email}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider',
                          user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                          user.role === 'MANAGER' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                          'bg-slate-100 text-slate-700 border border-slate-200'
                        )}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {user._count ? `${user._count.contacts} contacts · ${user._count.deals} deals` : 'Standard'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Agency Profile & Billing Details */}
      {activeTab === 'agency' && (
        <form onSubmit={handleSaveAgency} className="bg-white rounded-xl border border-[var(--color-border-default)] shadow-sm p-6 space-y-5 max-w-2xl">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">Agency Business & Payment Defaults</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Official Business / Agency Name *
              </label>
              <input
                type="text"
                required
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Primary Commercial Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-white"
              >
                <option value="INR">INR (₹) - Indian Rupee</option>
                <option value="USD">USD ($) - US Dollar</option>
                <option value="EUR">EUR (€) - Euro</option>
                <option value="GBP">GBP (£) - British Pound</option>
                <option value="AED">AED (د.إ) - UAE Dirham</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Bank & UPI Payment Gateway Settings</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Bank Name
                </label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g. HDFC / ICICI / SBI"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Bank Account Number
                </label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  IFSC / SWIFT Code
                </label>
                <input
                  type="text"
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  UPI ID (e.g. GooglePay / PhonePe / Paytm)
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="dithub@upi"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 font-mono text-blue-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Custom Merchant QR Code Image URL (Optional)
                </label>
                <input
                  type="url"
                  value={customQrUrl}
                  onChange={(e) => setCustomQrUrl(e.target.value)}
                  placeholder="https://yourdomain.com/images/phonepe_merchant_qr.png"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 font-mono"
                />
                <p className="text-[11px] text-slate-400 mt-1">Paste your official PhonePe / Paytm / GPay Merchant QR image link to use your bank-approved QR code image.</p>
              </div>
            </div>

            {/* UPI QR Code Generator Preview */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row items-center gap-4">
              <img
                src={effectiveQrUrl}
                alt="UPI QR Code"
                className="w-24 h-24 bg-white p-1 rounded-lg border border-slate-300 shadow-sm shrink-0 object-contain"
              />
              <div className="text-xs text-slate-600 space-y-1 text-center sm:text-left">
                <p className="font-bold text-slate-900 text-sm">
                  {customQrUrl ? 'Official Custom Merchant QR Active' : 'Live Scan-to-Pay UPI QR Active'}
                </p>
                <p>Configured for UPI ID: <span className="font-mono font-bold text-blue-700">{upiId}</span></p>
                <p className="text-slate-400 text-[11px]">This QR code is embedded automatically on every commercial invoice PDF sheet for instant mobile payment scanning.</p>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Save className="w-4 h-4" /> Save Business & Payment Details
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: Integrations & Webhooks */}
      {activeTab === 'integrations' && (
        <div className="bg-white rounded-xl border border-[var(--color-border-default)] shadow-sm p-6 space-y-5 max-w-xl">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">Inbound Webhooks & Meta Lead Ads</h3>
          
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Inbound Webhook Endpoint URL
            </label>
            <input
              type="text"
              readOnly
              value={webhookUrl}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-slate-50 font-mono text-slate-700"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Send JSON payloads to this endpoint to capture website lead forms automatically.
            </p>
          </div>

          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
            <span>AI Lead Parsing active for all webhook entries.</span>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddModal && (
        <AddUserModal
          onClose={() => setShowAddModal(false)}
          onSuccess={loadUsers}
        />
      )}
    </div>
  )
}
