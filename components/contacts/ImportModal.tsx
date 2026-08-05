'use client'

import { useState, useRef, useCallback } from 'react'
import { Upload, X, ChevronRight, AlertCircle, CheckCircle2, FileText, ArrowRight, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import type { ImportRow } from '@/app/api/contacts/import/route'

// CRM fields that CSV columns can be mapped to
const CRM_FIELDS: { value: string; label: string; required?: boolean }[] = [
  { value: 'firstName', label: 'First Name', required: true },
  { value: 'lastName', label: 'Last Name', required: true },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'title', label: 'Job Title' },
  { value: 'company', label: 'Company Name' },
  { value: 'leadStatus', label: 'Lead Status' },
  { value: 'source', label: 'Source' },
  { value: 'tags', label: 'Tags (comma-separated)' },
  { value: '__skip__', label: '— Skip this column —' },
]

// Try to auto-guess mapping from CSV header names
function guessMapping(header: string): string {
  const h = header.toLowerCase().trim().replace(/[\s_-]/g, '')
  if (['firstname', 'first', 'fname'].includes(h)) return 'firstName'
  if (['lastname', 'last', 'lname', 'surname'].includes(h)) return 'lastName'
  if (['email', 'emailaddress', 'e-mail'].includes(h)) return 'email'
  if (['phone', 'mobile', 'cell', 'phonenumber', 'tel'].includes(h)) return 'phone'
  if (['title', 'jobtitle', 'position', 'role'].includes(h)) return 'title'
  if (['company', 'companyname', 'organization', 'org', 'employer'].includes(h)) return 'company'
  if (['status', 'leadstatus', 'stage'].includes(h)) return 'leadStatus'
  if (['source', 'leadsource'].includes(h)) return 'source'
  if (['tags', 'tag', 'labels'].includes(h)) return 'tags'
  return '__skip__'
}

function parseCSV(text: string): { headers: string[]; rows: string[][] } {
  const lines = text.trim().split(/\r?\n/)
  if (lines.length < 2) return { headers: [], rows: [] }

  const parseRow = (line: string): string[] => {
    const result: string[] = []
    let current = ''
    let inQuotes = false
    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      if (char === '"') {
        inQuotes = !inQuotes
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim())
        current = ''
      } else {
        current += char
      }
    }
    result.push(current.trim())
    return result
  }

  const headers = parseRow(lines[0])
  const rows = lines.slice(1).filter(l => l.trim()).map(parseRow)
  return { headers, rows }
}

type Step = 'upload' | 'map' | 'confirm'

interface ImportModalProps {
  onClose: () => void
  onImported: (count: number) => void
}

export function ImportModal({ onClose, onImported }: ImportModalProps) {
  const [step, setStep] = useState<Step>('upload')
  const [isDragging, setIsDragging] = useState(false)
  const [headers, setHeaders] = useState<string[]>([])
  const [rawRows, setRawRows] = useState<string[][]>([])
  const [mapping, setMapping] = useState<Record<string, string>>({}) // csvHeader → crmField
  const [isImporting, setIsImporting] = useState(false)
  const [importResult, setImportResult] = useState<{ created: number; skipped: number; errors: any[] } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadFile = (file: File) => {
    if (!file.name.endsWith('.csv') && file.type !== 'text/csv') {
      toast.error('Please upload a CSV file')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      const { headers: h, rows: r } = parseCSV(text)
      if (!h.length) {
        toast.error('Could not parse CSV — check the file format')
        return
      }
      setHeaders(h)
      setRawRows(r)
      // Auto-guess mapping
      const guessed: Record<string, string> = {}
      h.forEach(col => { guessed[col] = guessMapping(col) })
      setMapping(guessed)
      setStep('map')
    }
    reader.readAsText(file)
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) loadFile(file)
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) loadFile(file)
  }

  const mappedRequired = ['firstName', 'lastName'].every(field =>
    Object.values(mapping).includes(field)
  )

  const previewRows = rawRows.slice(0, 3).map(row => {
    const obj: Record<string, string> = {}
    headers.forEach((h, i) => {
      const crmField = mapping[h]
      if (crmField && crmField !== '__skip__') {
        obj[crmField] = row[i] ?? ''
      }
    })
    return obj
  })

  const handleImport = async () => {
    setIsImporting(true)
    const rows: ImportRow[] = rawRows.map(row => {
      const obj: any = {}
      headers.forEach((h, i) => {
        const crmField = mapping[h]
        if (crmField && crmField !== '__skip__') {
          obj[crmField] = row[i] ?? ''
        }
      })
      return obj
    })

    try {
      const res = await fetch('/api/contacts/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows }),
      })
      const json = await res.json()
      if (json.success) {
        setImportResult(json.data)
        setStep('confirm')
      } else {
        toast.error(json.error ?? 'Import failed')
      }
    } catch {
      toast.error('Network error during import')
    } finally {
      setIsImporting(false)
    }
  }

  const STEPS: { key: Step; label: string }[] = [
    { key: 'upload', label: 'Upload' },
    { key: 'map', label: 'Map Fields' },
    { key: 'confirm', label: 'Done' },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl mx-4 bg-white rounded-xl shadow-2xl border border-[var(--color-border-default)] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border-default)] bg-[var(--color-bg-base)]">
          <div>
            <h2 className="text-[15px] font-semibold text-[var(--color-text-primary)]">Import Contacts</h2>
            <p className="text-[12px] text-[var(--color-text-tertiary)] mt-0.5">CSV format · Duplicate emails will be skipped</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-border-default)] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step indicators */}
        <div className="flex items-center gap-0 px-6 py-3 border-b border-[var(--color-border-default)]">
          {STEPS.map((s, i) => (
            <div key={s.key} className="flex items-center">
              <div className={cn(
                'flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-semibold transition-colors',
                step === s.key
                  ? 'bg-[var(--color-brand-accent)] text-white'
                  : STEPS.findIndex(x => x.key === step) > i
                  ? 'text-[var(--color-brand-accent)]'
                  : 'text-[var(--color-text-tertiary)]'
              )}>
                <span className={cn(
                  'w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0',
                  step === s.key ? 'bg-white/20' : 'bg-[var(--color-border-default)]'
                )}>
                  {i + 1}
                </span>
                {s.label}
              </div>
              {i < STEPS.length - 1 && (
                <ChevronRight className="w-3.5 h-3.5 text-[var(--color-text-tertiary)] mx-1" />
              )}
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="p-6">
          {/* STEP 1: Upload */}
          {step === 'upload' && (
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                'border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center cursor-pointer transition-all',
                isDragging
                  ? 'border-[var(--color-brand-accent)] bg-blue-50'
                  : 'border-[var(--color-border-strong)] hover:border-[var(--color-brand-accent)] hover:bg-[var(--color-bg-base)]'
              )}
            >
              <input ref={fileInputRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleFileChange} />
              <div className={cn('w-14 h-14 rounded-full flex items-center justify-center mb-4 transition-colors', isDragging ? 'bg-blue-100' : 'bg-[var(--color-bg-subtle)]')}>
                <Upload className={cn('w-7 h-7', isDragging ? 'text-[var(--color-brand-accent)]' : 'text-[var(--color-text-tertiary)]')} />
              </div>
              <p className="text-[15px] font-semibold text-[var(--color-text-primary)] mb-1">
                {isDragging ? 'Drop your CSV here' : 'Drag & drop your CSV file'}
              </p>
              <p className="text-[13px] text-[var(--color-text-tertiary)]">or click to browse</p>
              <div className="mt-6 flex items-center gap-2 text-[11px] text-[var(--color-text-tertiary)] bg-[var(--color-bg-base)] px-4 py-2 rounded-lg border border-[var(--color-border-default)]">
                <FileText className="w-3.5 h-3.5" />
                Expected columns: First Name, Last Name, Email, Phone, Title, Company, Status
              </div>
            </div>
          )}

          {/* STEP 2: Map Fields */}
          {step === 'map' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-[13px] text-[var(--color-text-secondary)]">
                  <strong>{rawRows.length}</strong> rows detected · Map each CSV column to a CRM field
                </p>
                {!mappedRequired && (
                  <div className="flex items-center gap-1.5 text-[12px] text-amber-600 font-medium">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Map First Name & Last Name to continue
                  </div>
                )}
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {headers.map((col) => (
                  <div key={col} className="flex items-center gap-3 p-3 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-base)]">
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-[var(--color-text-primary)] truncate">{col}</p>
                      {rawRows[0] && (
                        <p className="text-[11px] text-[var(--color-text-tertiary)] truncate mt-0.5">
                          e.g. {rawRows[0][headers.indexOf(col)] || '—'}
                        </p>
                      )}
                    </div>
                    <ArrowRight className="w-4 h-4 text-[var(--color-text-tertiary)] shrink-0" />
                    <select
                      value={mapping[col] ?? '__skip__'}
                      onChange={(e) => setMapping(prev => ({ ...prev, [col]: e.target.value }))}
                      className="w-52 px-2 py-1.5 text-[13px] border border-[var(--color-border-default)] rounded bg-white focus:outline-none focus:border-[var(--color-brand-accent)] transition-colors"
                    >
                      {CRM_FIELDS.map(f => (
                        <option key={f.value} value={f.value}>
                          {f.label}{f.required ? ' *' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              {previewRows.length > 0 && (
                <div className="mt-4 p-3 bg-[var(--color-bg-base)] rounded-lg border border-[var(--color-border-default)]">
                  <p className="text-[11px] font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider mb-2">Preview (first 3 rows)</p>
                  <div className="space-y-1">
                    {previewRows.map((row, i) => (
                      <div key={i} className="text-[12px] text-[var(--color-text-secondary)]">
                        {row.firstName} {row.lastName}
                        {row.email && <span className="text-[var(--color-text-tertiary)]"> · {row.email}</span>}
                        {row.company && <span className="text-[var(--color-text-tertiary)]"> · {row.company}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 mt-5">
                <button onClick={() => setStep('upload')} className="h-9 px-4 text-[13px] font-medium rounded border border-[var(--color-border-default)] hover:bg-[var(--color-bg-subtle)] transition-colors">
                  Back
                </button>
                <button
                  onClick={handleImport}
                  disabled={!mappedRequired || isImporting}
                  className="h-9 px-5 flex items-center gap-2 text-[13px] font-semibold rounded bg-[var(--color-brand-accent)] text-white hover:bg-[var(--color-brand-accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isImporting ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Importing…</>
                  ) : (
                    <>Import {rawRows.length} contacts</>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Done */}
          {step === 'confirm' && importResult && (
            <div className="flex flex-col items-center text-center py-6">
              <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-9 h-9 text-green-500" />
              </div>
              <h3 className="text-[18px] font-bold text-[var(--color-text-primary)]">Import complete!</h3>
              <p className="text-[13px] text-[var(--color-text-secondary)] mt-2 mb-6">
                Your contacts have been added to the CRM.
              </p>
              <div className="flex items-center gap-6 mb-6">
                <div className="text-center">
                  <p className="text-[28px] font-bold text-green-600">{importResult.created}</p>
                  <p className="text-[12px] text-[var(--color-text-tertiary)] font-medium">Created</p>
                </div>
                <div className="w-px h-10 bg-[var(--color-border-default)]" />
                <div className="text-center">
                  <p className="text-[28px] font-bold text-amber-500">{importResult.skipped}</p>
                  <p className="text-[12px] text-[var(--color-text-tertiary)] font-medium">Skipped (duplicates)</p>
                </div>
                {importResult.errors.length > 0 && (
                  <>
                    <div className="w-px h-10 bg-[var(--color-border-default)]" />
                    <div className="text-center">
                      <p className="text-[28px] font-bold text-red-500">{importResult.errors.length}</p>
                      <p className="text-[12px] text-[var(--color-text-tertiary)] font-medium">Errors</p>
                    </div>
                  </>
                )}
              </div>

              {importResult.errors.length > 0 && (
                <div className="w-full text-left bg-red-50 border border-red-100 rounded-lg p-3 mb-4 max-h-32 overflow-y-auto">
                  <p className="text-[11px] font-bold text-red-700 uppercase tracking-wide mb-2">Row Errors</p>
                  {importResult.errors.map((e, i) => (
                    <p key={i} className="text-[12px] text-red-600">Row {e.row}: {e.reason}</p>
                  ))}
                </div>
              )}

              <button
                onClick={() => onImported(importResult.created)}
                className="h-9 px-6 text-[13px] font-semibold rounded bg-[var(--color-brand-primary)] text-white hover:bg-slate-800 transition-colors"
              >
                Done — View Contacts
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
