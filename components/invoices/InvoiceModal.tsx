'use client'

import { useState } from 'react'
import { Printer, Send, X, Plus, Trash2, Globe, Sparkles, LayoutGrid, ShieldCheck, QrCode, Building2, ChevronDown, ChevronUp } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'

interface InvoiceModalProps {
  onClose: () => void
  initialClient?: { name: string; email?: string }
}

export interface InvoiceLineItem {
  id: string
  resource: string
  hours: number
  hourlyRate: number
  amount: number
}

const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'INR', symbol: '₹', label: 'INR (₹)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  { code: 'AED', symbol: 'AED ', label: 'AED (د.إ)' },
]

export function InvoiceModal({ onClose, initialClient }: InvoiceModalProps) {
  // Template Switcher ('CORPORATE' vs 'CLASSIC_GRID')
  const [templateStyle, setTemplateStyle] = useState<'CORPORATE' | 'CLASSIC_GRID'>('CORPORATE')

  // Toggle Quick Settings Drawer
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(true)

  // Top Header Agency Details
  const [agencyName, setAgencyName] = useState('Digital IT Hub Software Solutions')
  const [agencyAddress, setAgencyAddress] = useState(
    'Flat No. 306, Jana Chaitanya Housing, Happy Homes-12, floor-3, Pendurthi, Visakhapatnam, Andhra Pradesh State, 531173, India.'
  )
  const [invoiceNumber, setInvoiceNumber] = useState('DITH1010')
  const [invoiceDate, setInvoiceDate] = useState(format(new Date(), 'dd/MM/yyyy'))
  const [dueDate, setDueDate] = useState(format(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'))
  const [paymentTerms, setPaymentTerms] = useState('Immediate')
  const [modeOfPayment, setModeOfPayment] = useState('Online Transfer')
  const [currencyCode, setCurrencyCode] = useState('USD')
  const [invoiceMonth, setInvoiceMonth] = useState('May 2026')
  const [taxRate, setTaxRate] = useState(18) // 18% GST

  // Bill To Client Details
  const [clientName, setClientName] = useState(initialClient?.name || 'Behavior Education Services Team')
  const [clientEmail, setClientEmail] = useState(initialClient?.email || 'billing@behavior-edu.com')
  const [billToAddress, setBillToAddress] = useState(
    '17037 Chatsworth Street, 102, Granada Hills, CA 91344'
  )

  // Bank Account Details
  const [bankName, setBankName] = useState('Canara Bank')
  const [accountName, setAccountName] = useState('DIGITAL IT HUB SOFTWARE SOLUTIONS')
  const [accountNumber, setAccountNumber] = useState('4474201000152')
  const [ifscCode, setIfscCode] = useState('CNRB0004474')
  const [swiftCode, setSwiftCode] = useState('CNRBINBBBFD')
  const [micrCode, setMicrCode] = useState('530015018')
  const [accountBranch, setAccountBranch] = useState('4474-VISAKHAPATNAM PENDURTHI 531173')

  // UPI & QR Settings
  const [upiId, setUpiId] = useState('dithub@upi')
  const [customQrUrl, setCustomQrUrl] = useState('')
  const [signedBy, setSignedBy] = useState('Mohan Kannuru')

  const effectiveQrUrl = customQrUrl && customQrUrl.trim() !== ''
    ? customQrUrl.trim()
    : `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(`upi://pay?pa=${upiId}&pn=${agencyName}&cu=INR`)}`

  const selectedCurrency = CURRENCIES.find(c => c.code === currencyCode) || CURRENCIES[0]

  // Line items
  const [items, setItems] = useState<InvoiceLineItem[]>([
    {
      id: '1',
      resource: 'Evercrest (Review Management & Social Media Marketing, Creative Designs)',
      hours: 65,
      hourlyRate: 3,
      amount: 195,
    },
    {
      id: '2',
      resource: 'Swaroopa Meetings',
      hours: 2,
      hourlyRate: 3,
      amount: 6,
    },
  ])

  const subtotalAmount = items.reduce((sum, item) => sum + Number(item.amount || 0), 0)
  const taxAmount = (subtotalAmount * taxRate) / 100
  const grandTotal = templateStyle === 'CORPORATE' ? subtotalAmount + taxAmount : subtotalAmount

  const addItem = () => {
    setItems([
      ...items,
      {
        id: Date.now().toString(),
        resource: 'New Technical Resource / Enterprise Consultation',
        hours: 10,
        hourlyRate: 10,
        amount: 100,
      },
    ])
  }

  const removeItem = (id: string) => {
    if (items.length <= 1) return
    setItems(items.filter(item => item.id !== id))
  }

  const updateItem = (id: string, field: keyof InvoiceLineItem, val: any) => {
    setItems(
      items.map(item => {
        if (item.id !== id) return item
        const updated = { ...item, [field]: val }
        if (field === 'hours' || field === 'hourlyRate') {
          updated.amount = Number(updated.hours || 0) * Number(updated.hourlyRate || 0)
        }
        return updated
      })
    )
  }

  const handlePrint = () => {
    const container = document.getElementById('invoice-printable-canvas')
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
          <title>${invoiceNumber || 'Invoice'} - DIGITAL IT HUB</title>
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
    toast.success(`Invoice ${invoiceNumber} (${selectedCurrency.symbol}${grandTotal.toLocaleString()}) sent to ${clientEmail}!`)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm overflow-y-auto p-4 sm:p-6 flex items-start sm:items-center justify-center">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-300 my-auto flex flex-col overflow-hidden max-h-[90vh]">
        
        {/* Header Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between px-6 py-3.5 bg-slate-900 text-white shrink-0 gap-3 border-b border-slate-800">
          
          {/* Template Style Toggle Switcher */}
          <div className="flex items-center gap-2 bg-slate-800 p-1 rounded-xl border border-slate-700">
            <button
              onClick={() => setTemplateStyle('CORPORATE')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                templateStyle === 'CORPORATE'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Modern Corporate
            </button>
            <button
              onClick={() => setTemplateStyle('CLASSIC_GRID')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                templateStyle === 'CLASSIC_GRID'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Classic Grid Sheet
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSettingsDrawer(!showSettingsDrawer)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg text-blue-300 flex items-center gap-1.5 transition-colors border border-slate-700"
            >
              <QrCode className="w-3.5 h-3.5" /> Bank & QR Controls {showSettingsDrawer ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {/* Currency Selector */}
            <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 px-2.5 py-1 rounded-lg text-xs">
              <Globe className="w-3.5 h-3.5 text-blue-400" />
              <select
                value={currencyCode}
                onChange={(e) => setCurrencyCode(e.target.value)}
                className="bg-transparent text-white font-bold text-xs focus:outline-none cursor-pointer"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-slate-900 text-white">
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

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
              <Send className="w-3.5 h-3.5" /> Send Invoice
            </button>

            <button onClick={onClose} className="p-1 rounded text-slate-400 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Dedicated Quick Edit Control Drawer for Bank & UPI QR */}
        {showSettingsDrawer && (
          <div className="no-print p-4 bg-slate-100 border-b border-slate-200 text-xs space-y-3 shrink-0">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                <Building2 className="w-4 h-4 text-blue-600" /> Bank & UPI QR Code Control Panel
              </span>
              <span className="text-[10px] text-slate-500 font-medium">Changes apply immediately to both Modern & Classic templates</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">UPI ID</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="dithub@upi"
                  className="w-full bg-white border border-slate-300 rounded px-2 py-1 font-mono font-bold text-blue-700 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Custom Merchant QR Image URL</label>
                <input
                  type="url"
                  value={customQrUrl}
                  onChange={(e) => setCustomQrUrl(e.target.value)}
                  placeholder="https://domain.com/phonepe_qr.png"
                  className="w-full bg-white border border-slate-300 rounded px-2 py-1 font-mono text-slate-700 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Bank Name</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded px-2 py-1 font-semibold text-slate-800 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Account Number</label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded px-2 py-1 font-mono text-slate-800 focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          </div>
        )}

        {/* Printable Canvas Section Container */}
        <div id="invoice-printable-canvas" className="p-8 overflow-y-auto bg-white text-slate-900 font-sans space-y-6 flex-1">
          
          {/* ========================================================= */}
          {/* OPTION 1: MODERN CORPORATE EXECUTIVE STYLE (100% EDITABLE) */}
          {/* ========================================================= */}
          {templateStyle === 'CORPORATE' && (
            <div className="space-y-8">
              
              {/* Corporate Header Bar */}
              <div className="flex justify-between items-start border-b border-slate-200 pb-6">
                <div>
                  <img
                    src="https://digitalithub.com/images/logo.png"
                    alt="Digital IT Hub Logo"
                    className="h-12 w-auto object-contain mb-2"
                  />
                  <input
                    type="text"
                    value={agencyName}
                    onChange={(e) => setAgencyName(e.target.value)}
                    className="text-xl font-black text-slate-900 tracking-tight bg-transparent w-full focus:bg-slate-50 focus:outline-none px-1 py-0.5 rounded"
                  />
                  <textarea
                    value={agencyAddress}
                    onChange={(e) => setAgencyAddress(e.target.value)}
                    rows={2}
                    className="text-xs text-slate-500 max-w-sm mt-0.5 leading-relaxed bg-transparent w-full focus:bg-slate-50 focus:outline-none px-1 py-0.5 rounded resize-none"
                  />
                </div>
                <div className="text-right space-y-2">
                  <div className="inline-flex items-center gap-1 bg-slate-900 text-white px-3.5 py-1 rounded-full text-xs font-extrabold shadow-sm">
                    <span>INVOICE #</span>
                    <input
                      type="text"
                      value={invoiceNumber}
                      onChange={(e) => setInvoiceNumber(e.target.value)}
                      className="bg-transparent text-white font-black text-xs focus:outline-none w-24 uppercase"
                    />
                  </div>
                  <div className="text-xs text-slate-600 space-y-1">
                    <div className="flex justify-end items-center gap-1">
                      <span className="font-semibold text-slate-800">Issue Date:</span>
                      <input
                        type="text"
                        value={invoiceDate}
                        onChange={(e) => setInvoiceDate(e.target.value)}
                        className="bg-transparent text-slate-900 font-bold text-xs w-24 text-right focus:outline-none border-b border-slate-200"
                      />
                    </div>
                    <div className="flex justify-end items-center gap-1">
                      <span className="font-semibold text-slate-800">Billing Period:</span>
                      <input
                        type="text"
                        value={invoiceMonth}
                        onChange={(e) => setInvoiceMonth(e.target.value)}
                        className="bg-transparent text-slate-900 text-xs w-24 text-right focus:outline-none border-b border-slate-200"
                      />
                    </div>
                    <div className="flex justify-end items-center gap-1">
                      <span className="font-semibold text-slate-800">Payment Terms:</span>
                      <input
                        type="text"
                        value={paymentTerms}
                        onChange={(e) => setPaymentTerms(e.target.value)}
                        className="bg-transparent text-slate-900 text-xs w-24 text-right focus:outline-none border-b border-slate-200 font-semibold"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Billed To & Bank/UPI Card Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Bill To */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Billed To Client</p>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="font-extrabold text-sm text-slate-900 bg-transparent w-full focus:bg-white focus:outline-none px-1 py-0.5 rounded"
                  />
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    className="text-xs text-blue-600 bg-transparent w-full focus:bg-white focus:outline-none font-medium px-1 py-0.5 rounded"
                  />
                  <textarea
                    value={billToAddress}
                    onChange={(e) => setBillToAddress(e.target.value)}
                    rows={2}
                    className="text-xs text-slate-600 bg-transparent w-full focus:bg-white focus:outline-none resize-none leading-normal px-1 py-0.5 rounded"
                  />
                </div>

                {/* Bank Account */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1 text-xs">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Bank Transfer Gateway</p>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="font-bold text-slate-900 bg-transparent w-full focus:bg-white focus:outline-none px-1 rounded"
                  />
                  <div className="flex items-center gap-1 font-mono text-[11px] text-slate-700">
                    <span>A/C:</span>
                    <input
                      type="text"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      className="font-mono bg-transparent w-full focus:bg-white focus:outline-none px-1 rounded"
                    />
                  </div>
                  <div className="flex items-center gap-1 font-mono text-[11px] text-slate-600">
                    <span>IFSC:</span>
                    <input
                      type="text"
                      value={ifscCode}
                      onChange={(e) => setIfscCode(e.target.value)}
                      className="font-mono bg-transparent focus:bg-white focus:outline-none px-1 rounded w-28 uppercase"
                    />
                    <span>SWIFT:</span>
                    <input
                      type="text"
                      value={swiftCode}
                      onChange={(e) => setSwiftCode(e.target.value)}
                      className="font-mono bg-transparent focus:bg-white focus:outline-none px-1 rounded w-28 uppercase"
                    />
                  </div>
                </div>

                {/* Scan-to-Pay QR Card */}
                <div className="p-3 bg-slate-900 text-white rounded-xl flex items-center gap-3 border border-slate-800 shadow-md">
                  <img
                    src={effectiveQrUrl}
                    alt="UPI QR Code"
                    className="w-16 h-16 bg-white p-1 rounded-lg shrink-0 object-contain"
                  />
                  <div className="text-xs min-w-0 flex-1">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                      <ShieldCheck className="w-3 h-3" /> Scan to Pay via UPI
                    </span>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="upi-id@bank"
                      className="font-mono text-white font-bold text-xs bg-slate-800/80 w-full px-1.5 py-0.5 rounded focus:outline-none focus:ring-1 focus:ring-blue-400 mt-0.5"
                    />
                    <p className="text-[10px] text-slate-400 mt-0.5">Google Pay / PhonePe / Paytm</p>
                  </div>
                </div>

              </div>

              {/* Corporate Line Items Table */}
              <div>
                <div className="flex justify-between items-center mb-2.5 no-print">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Itemized Services & Hours</span>
                  <button
                    type="button"
                    onClick={addItem}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> + Add Line Item
                  </button>
                </div>

                <table className="w-full text-left border-collapse rounded-xl overflow-hidden shadow-sm border border-slate-200">
                  <thead className="bg-slate-900 text-white text-[11px] font-extrabold uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Resource / Deliverable</th>
                      <th className="py-3 px-4 text-center w-28">Hours</th>
                      <th className="py-3 px-4 text-right w-36">Rate ({selectedCurrency.symbol})</th>
                      <th className="py-3 px-4 text-right w-36">Amount ({selectedCurrency.symbol})</th>
                      <th className="py-3 px-2 w-8 no-print"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {items.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3 px-4">
                          <textarea
                            value={item.resource}
                            onChange={(e) => updateItem(item.id, 'resource', e.target.value)}
                            rows={2}
                            className="w-full font-semibold text-slate-900 bg-transparent focus:outline-none leading-snug resize-none"
                          />
                        </td>
                        <td className="py-3 px-4 text-center">
                          <input
                            type="number"
                            value={item.hours}
                            onChange={(e) => updateItem(item.id, 'hours', Number(e.target.value))}
                            className="w-16 text-center font-bold text-slate-900 border border-slate-200 rounded py-1 text-xs focus:outline-none"
                          />
                        </td>
                        <td className="py-3 px-4 text-right">
                          <input
                            type="number"
                            value={item.hourlyRate}
                            onChange={(e) => updateItem(item.id, 'hourlyRate', Number(e.target.value))}
                            className="w-20 text-right font-bold text-slate-900 border border-slate-200 rounded py-1 px-1 text-xs focus:outline-none"
                          />
                        </td>
                        <td className="py-3 px-4 text-right font-extrabold text-slate-900 text-sm">
                          {selectedCurrency.symbol}{item.amount.toLocaleString()}
                        </td>
                        <td className="py-3 px-2 text-right no-print">
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="text-slate-300 hover:text-red-600 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Corporate Totals & Signature Bar */}
              <div className="flex flex-col sm:flex-row justify-between items-end gap-6 pt-4 border-t border-slate-200">
                <div className="space-y-1 text-xs text-slate-500">
                  <p className="font-bold text-slate-900 text-sm">Thank you for your business!</p>
                  <p>All remittances payable to <span className="font-semibold text-slate-800">{accountName}</span></p>
                </div>

                <div className="w-72 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span className="font-medium">Subtotal Amount:</span>
                    <span className="font-bold text-slate-900">{selectedCurrency.symbol}{subtotalAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 items-center">
                    <span className="font-medium">GST / Tax ({taxRate}%):</span>
                    <span className="font-bold text-slate-900">{selectedCurrency.symbol}{taxAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-300">
                    <span>Grand Total Due:</span>
                    <span className="text-blue-600">{selectedCurrency.symbol}{grandTotal.toLocaleString()}</span>
                  </div>

                  <div className="pt-4 border-t border-slate-100 text-right">
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Authorized Signatory</p>
                    <input
                      type="text"
                      value={signedBy}
                      onChange={(e) => setSignedBy(e.target.value)}
                      className="font-bold text-slate-900 text-xs bg-transparent border-b border-slate-300 focus:outline-none text-right w-full mt-1"
                    />
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* OPTION 2: CLASSIC GRID SHEET STYLE (Exact Sample Image)   */}
          {/* ========================================================= */}
          {templateStyle === 'CLASSIC_GRID' && (
            <div className="space-y-6">
              
              {/* Top Branding Section: Logo & INVOICE_1010 */}
              <div className="flex justify-between items-start">
                <div>
                  <img
                    src="https://digitalithub.com/images/logo.png"
                    alt="Digital IT Hub Logo"
                    className="h-12 w-auto object-contain mb-2"
                  />
                  <div className="flex items-center gap-1">
                    <span className="text-xl font-bold text-slate-800">INVOICE_</span>
                    <input
                      type="text"
                      value={invoiceNumber}
                      onChange={(e) => setInvoiceNumber(e.target.value)}
                      className="text-xl font-bold text-slate-900 bg-transparent border-b border-slate-300 focus:outline-none focus:border-blue-600 px-1 w-36"
                    />
                  </div>
                </div>
              </div>

              {/* Master Table Sheet (Crisp borders matching sample image) */}
              <table className="w-full border-collapse border border-slate-700 text-xs">
                <tbody>
                  
                  {/* Row 1: Agency Address (Left) & Invoice Date (Right) */}
                  <tr>
                    <td className="w-1/2 p-3 border border-slate-700 align-top">
                      <input
                        type="text"
                        value={agencyName}
                        onChange={(e) => setAgencyName(e.target.value)}
                        className="font-bold text-slate-900 w-full bg-transparent focus:bg-slate-50 focus:outline-none mb-1 text-sm"
                      />
                      <textarea
                        value={agencyAddress}
                        onChange={(e) => setAgencyAddress(e.target.value)}
                        rows={3}
                        className="w-full text-slate-700 bg-transparent focus:bg-slate-50 focus:outline-none text-xs resize-none leading-relaxed"
                      />
                    </td>
                    <td className="w-1/2 p-0 border border-slate-700 align-top">
                      <div className="flex border-b border-slate-700">
                        <div className="w-1/2 p-2.5 font-semibold text-right pr-4 text-slate-700 border-r border-slate-700">Invoice DATE:</div>
                        <div className="w-1/2 p-2.5 font-bold">
                          <input
                            type="text"
                            value={invoiceDate}
                            onChange={(e) => setInvoiceDate(e.target.value)}
                            className="w-full bg-transparent focus:outline-none font-bold text-slate-900"
                          />
                        </div>
                      </div>
                      <div className="flex border-b border-slate-700">
                        <div className="w-1/2 p-2.5 font-semibold text-right pr-4 text-slate-700 border-r border-slate-700">INVOICE</div>
                        <div className="w-1/2 p-2.5 font-bold text-slate-900">{invoiceNumber}</div>
                      </div>
                      <div className="flex border-b border-slate-700">
                        <div className="w-1/2 p-2.5 font-semibold text-right pr-4 text-slate-700 border-r border-slate-700">Payment Terms</div>
                        <div className="w-1/2 p-2.5">
                          <input
                            type="text"
                            value={paymentTerms}
                            onChange={(e) => setPaymentTerms(e.target.value)}
                            className="w-full bg-transparent focus:outline-none text-slate-900 font-semibold"
                          />
                        </div>
                      </div>
                      <div className="flex border-b border-slate-700">
                        <div className="w-1/2 p-2.5 font-semibold text-right pr-4 text-slate-700 border-r border-slate-700">Mode of payment</div>
                        <div className="w-1/2 p-2.5">
                          <input
                            type="text"
                            value={modeOfPayment}
                            onChange={(e) => setModeOfPayment(e.target.value)}
                            className="w-full bg-transparent focus:outline-none text-slate-900"
                          />
                        </div>
                      </div>
                      <div className="flex border-b border-slate-700">
                        <div className="w-1/2 p-2.5 font-semibold text-right pr-4 text-slate-700 border-r border-slate-700">Currency</div>
                        <div className="w-1/2 p-2.5 font-bold text-slate-900">{currencyCode}</div>
                      </div>
                      <div className="flex">
                        <div className="w-1/2 p-2.5 font-semibold text-right pr-4 text-slate-700 border-r border-slate-700">Invoice Month</div>
                        <div className="w-1/2 p-2.5">
                          <input
                            type="text"
                            value={invoiceMonth}
                            onChange={(e) => setInvoiceMonth(e.target.value)}
                            className="w-full bg-transparent focus:outline-none text-slate-900"
                          />
                        </div>
                      </div>
                    </td>
                  </tr>

                  {/* Table Section Header: BILL TO & Bank Account Details */}
                  <tr className="bg-[#102a45] text-white font-bold text-xs text-center border-t-2 border-slate-800">
                    <td className="p-2.5 border border-slate-700 tracking-wider uppercase">BILL TO</td>
                    <td className="p-2.5 border border-slate-700 tracking-wider uppercase">Bank Account Details</td>
                  </tr>

                  {/* Row 2: Client Bill To & Bank Details Grid */}
                  <tr>
                    <td className="p-3 border border-slate-700 align-top space-y-1">
                      <input
                        type="text"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="font-bold text-slate-900 bg-transparent w-full focus:outline-none"
                      />
                      <textarea
                        value={billToAddress}
                        onChange={(e) => setBillToAddress(e.target.value)}
                        rows={5}
                        className="w-full font-semibold text-slate-900 bg-transparent focus:bg-slate-50 focus:outline-none text-xs leading-relaxed resize-none"
                      />
                    </td>
                    <td className="p-0 border border-slate-700 align-top">
                      <div className="flex border-b border-slate-300">
                        <div className="w-5/12 p-2 font-semibold text-right pr-3 text-slate-700 border-r border-slate-700">Bank Name</div>
                        <div className="w-7/12 p-2 font-bold">
                          <input
                            type="text"
                            value={bankName}
                            onChange={(e) => setBankName(e.target.value)}
                            className="w-full bg-transparent focus:outline-none text-slate-900"
                          />
                        </div>
                      </div>
                      <div className="flex border-b border-slate-300">
                        <div className="w-5/12 p-2 font-semibold text-right pr-3 text-slate-700 border-r border-slate-700">Account Name</div>
                        <div className="w-7/12 p-2 font-bold text-slate-900">
                          <input
                            type="text"
                            value={accountName}
                            onChange={(e) => setAccountName(e.target.value)}
                            className="w-full bg-transparent focus:outline-none text-slate-900 uppercase"
                          />
                        </div>
                      </div>
                      <div className="flex border-b border-slate-300">
                        <div className="w-5/12 p-2 font-semibold text-right pr-3 text-slate-700 border-r border-slate-700">Account Number</div>
                        <div className="w-7/12 p-2 font-bold font-mono text-slate-900">
                          <input
                            type="text"
                            value={accountNumber}
                            onChange={(e) => setAccountNumber(e.target.value)}
                            className="w-full bg-transparent focus:outline-none text-slate-900 font-mono"
                          />
                        </div>
                      </div>
                      <div className="flex border-b border-slate-300">
                        <div className="w-5/12 p-2 font-semibold text-right pr-3 text-slate-700 border-r border-slate-700">IFSC Code</div>
                        <div className="w-7/12 p-2 font-bold font-mono text-slate-900">
                          <input
                            type="text"
                            value={ifscCode}
                            onChange={(e) => setIfscCode(e.target.value)}
                            className="w-full bg-transparent focus:outline-none text-slate-900 font-mono uppercase"
                          />
                        </div>
                      </div>
                      <div className="flex border-b border-slate-300">
                        <div className="w-5/12 p-2 font-semibold text-right pr-3 text-slate-700 border-r border-slate-700">SWIFT Code</div>
                        <div className="w-7/12 p-2 font-bold font-mono text-slate-900">
                          <input
                            type="text"
                            value={swiftCode}
                            onChange={(e) => setSwiftCode(e.target.value)}
                            className="w-full bg-transparent focus:outline-none text-slate-900 font-mono uppercase"
                          />
                        </div>
                      </div>
                      <div className="flex border-b border-slate-300">
                        <div className="w-5/12 p-2 font-semibold text-right pr-3 text-slate-700 border-r border-slate-700">MICR CODE</div>
                        <div className="w-7/12 p-2 font-bold font-mono text-slate-900">
                          <input
                            type="text"
                            value={micrCode}
                            onChange={(e) => setMicrCode(e.target.value)}
                            className="w-full bg-transparent focus:outline-none text-slate-900 font-mono"
                          />
                        </div>
                      </div>
                      <div className="flex">
                        <div className="w-5/12 p-2 font-semibold text-right pr-3 text-slate-700 border-r border-slate-700">Account Branch</div>
                        <div className="w-7/12 p-2 text-slate-900 font-medium">
                          <textarea
                            value={accountBranch}
                            onChange={(e) => setAccountBranch(e.target.value)}
                            rows={2}
                            className="w-full bg-transparent focus:outline-none text-slate-900 text-xs resize-none"
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Line Items Table: Resource | Hours | AMOUNT (USD$) */}
              <div className="space-y-2">
                <div className="flex justify-between items-center no-print">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Line Items / Services</span>
                  <button
                    type="button"
                    onClick={addItem}
                    className="px-3 py-1 bg-[#102a45] hover:bg-[#1a365d] text-white text-xs font-bold rounded flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> + Add Resource Line
                  </button>
                </div>

                <table className="w-full border-collapse border border-slate-700 text-xs">
                  <thead>
                    <tr className="bg-[#102a45] text-white font-bold text-xs text-center border border-slate-700">
                      <th className="p-2.5 border border-slate-700 text-center w-7/12">Resource</th>
                      <th className="p-2.5 border border-slate-700 text-center w-2/12">Hours</th>
                      <th className="p-2.5 border border-slate-700 text-center w-3/12">
                        AMOUNT ({selectedCurrency.code}{selectedCurrency.symbol})
                      </th>
                      <th className="p-1 w-6 no-print border border-slate-700"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-2.5 border border-slate-700 font-semibold text-slate-900">
                          <textarea
                            value={item.resource}
                            onChange={(e) => updateItem(item.id, 'resource', e.target.value)}
                            rows={2}
                            className="w-full bg-transparent focus:bg-white focus:outline-none text-xs font-semibold leading-snug resize-none"
                          />
                        </td>
                        <td className="p-2.5 border border-slate-700 text-center font-bold text-slate-900">
                          <input
                            type="number"
                            value={item.hours}
                            onChange={(e) => updateItem(item.id, 'hours', Number(e.target.value))}
                            className="w-16 text-center font-bold bg-transparent focus:outline-none"
                          />
                        </td>
                        <td className="p-2.5 border border-slate-700 text-right font-extrabold text-slate-900 text-sm pr-6">
                          {selectedCurrency.symbol}
                          <input
                            type="number"
                            value={item.amount}
                            onChange={(e) => updateItem(item.id, 'amount', Number(e.target.value))}
                            className="w-24 text-right font-extrabold bg-transparent focus:outline-none"
                          />
                        </td>
                        <td className="p-1 border border-slate-700 text-center no-print">
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="text-slate-300 hover:text-red-600 p-1"
                            title="Remove row"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}

                    {/* Total Row matching sample image */}
                    <tr className="font-bold text-xs border border-slate-700 bg-slate-50">
                      <td className="p-2.5 border border-slate-700 font-bold text-slate-900 text-sm">Total</td>
                      <td className="p-2.5 border border-slate-700"></td>
                      <td className="p-2.5 border border-slate-700 text-right font-black text-slate-900 text-base pr-6">
                        {selectedCurrency.symbol}{subtotalAmount}
                      </td>
                      <td className="no-print border border-slate-700"></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Footer & Signature Section matching sample image */}
              <table className="w-full border-collapse border border-slate-700 text-xs">
                <tbody>
                  <tr>
                    <td colSpan={2} className="p-2.5 border border-slate-700 text-center font-bold text-slate-900 text-sm bg-slate-50">
                      Thank you for your business!
                    </td>
                  </tr>
                  <tr>
                    <td className="w-1/2 p-4 border border-slate-700 align-bottom text-slate-400 text-[10px]">
                      Payment Gateway UPI ID: <span className="font-mono text-slate-700 font-bold">{upiId}</span>
                    </td>
                    <td className="w-1/2 p-4 border border-slate-700 align-bottom text-left space-y-1">
                      <p className="font-semibold text-slate-800">Signed By</p>
                      <input
                        type="text"
                        value={signedBy}
                        onChange={(e) => setSignedBy(e.target.value)}
                        className="font-bold text-slate-900 text-sm bg-transparent border-b border-slate-300 focus:outline-none w-full"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>

            </div>
          )}

        </div>

      </div>
    </div>
  )
}
