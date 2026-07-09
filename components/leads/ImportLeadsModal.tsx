import { useState, useRef } from 'react'
import { UploadCloud, FileType, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'

export interface ParsedLead {
  id: string
  name: string
  contact: string
  email: string
  status: string
  source: string
  score: number
  date: string
}

interface ImportLeadsModalProps {
  onImport: (leads: ParsedLead[]) => void
  onCancel: () => void
}

export function ImportLeadsModal({ onImport, onCancel }: ImportLeadsModalProps) {
  const [file, setFile] = useState<File | null>(null)
  const [isParsing, setIsParsing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0]
      if (selectedFile.type === 'text/csv' || selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile)
      } else {
        toast.error('Please upload a valid CSV file.')
      }
    }
  }

  const parseCSV = () => {
    if (!file) return

    setIsParsing(true)
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string
        const lines = text.split('\n').filter(line => line.trim() !== '')
        
        if (lines.length <= 1) {
          toast.error('CSV appears to be empty or missing data.')
          setIsParsing(false)
          return
        }

        const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
        
        // Map headers to column indices
        const nameIdx = headers.findIndex(h => h.includes('name') || h.includes('company'))
        const contactIdx = headers.findIndex(h => h.includes('contact') || h.includes('person'))
        const emailIdx = headers.findIndex(h => h.includes('email'))
        const statusIdx = headers.findIndex(h => h.includes('status'))
        const sourceIdx = headers.findIndex(h => h.includes('source'))
        const scoreIdx = headers.findIndex(h => h.includes('score'))

        if (nameIdx === -1) {
          toast.error('CSV must contain a "Name" or "Company" column.')
          setIsParsing(false)
          return
        }

        const parsedLeads: ParsedLead[] = []

        for (let i = 1; i < lines.length; i++) {
          const row = lines[i].split(',').map(val => val.trim().replace(/^"|"$/g, ''))
          
          if (row.length < headers.length && row.length <= 1) continue // Skip malformed short rows
          
          parsedLeads.push({
            id: Math.random().toString(36).substr(2, 9),
            name: row[nameIdx] || 'Unknown Company',
            contact: contactIdx !== -1 ? row[contactIdx] : '',
            email: emailIdx !== -1 ? row[emailIdx] : '',
            status: statusIdx !== -1 && row[statusIdx] ? row[statusIdx].toUpperCase() : 'NEW',
            source: sourceIdx !== -1 && row[sourceIdx] ? row[sourceIdx] : 'Import',
            score: scoreIdx !== -1 && !isNaN(parseInt(row[scoreIdx])) ? parseInt(row[scoreIdx]) : Math.floor(Math.random() * 100),
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          })
        }

        setIsParsing(false)
        onImport(parsedLeads)
      } catch (err) {
        toast.error('Failed to parse CSV. Make sure it is correctly formatted.')
        setIsParsing(false)
      }
    }

    reader.onerror = () => {
      toast.error('Failed to read the file.')
      setIsParsing(false)
    }

    reader.readAsText(file)
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="flex-1 p-6 space-y-6">
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3 text-blue-800 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-blue-600" />
          <p>
            Your CSV file should include a header row. To map correctly, include columns named like <strong>Name</strong>, <strong>Contact</strong>, <strong>Email</strong>, <strong>Source</strong>, or <strong>Status</strong>.
          </p>
        </div>

        <div 
          className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center text-center bg-white cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            accept=".csv"
            ref={fileInputRef}
            className="hidden" 
            onChange={handleFileChange}
          />
          
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-500">
            {file ? <FileType className="w-6 h-6 text-blue-600" /> : <UploadCloud className="w-6 h-6" />}
          </div>
          
          <h3 className="text-sm font-semibold text-gray-900 mb-1">
            {file ? file.name : 'Click to upload CSV'}
          </h3>
          <p className="text-xs text-gray-500 max-w-xs mx-auto">
            {file ? `File selected (${(file.size / 1024).toFixed(1)} KB)` : 'Standard CSV format, comma separated.'}
          </p>

          {file && (
            <button 
              className="mt-4 text-xs font-medium text-blue-600 hover:text-blue-700"
              onClick={(e) => {
                e.stopPropagation()
                setFile(null)
                if (fileInputRef.current) fileInputRef.current.value = ''
              }}
            >
              Remove file
            </button>
          )}
        </div>

      </div>

      <div className="p-4 border-t border-gray-200 bg-white flex items-center justify-end gap-3">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={parseCSV}
          disabled={!file || isParsing}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors disabled:opacity-50"
        >
          {isParsing ? 'Importing...' : 'Import Leads'}
        </button>
      </div>
    </div>
  )
}
