'use client'

import { useSession, signOut } from 'next-auth/react'
import { Bell, ChevronDown, LogOut, User, Search, Plus, Settings, HelpCircle, ChevronRight } from 'lucide-react'
import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { CommandPalette } from '@/components/shared/CommandPalette'

interface TopNavProps {
  title?: string
}

export function TopNav({ title }: TopNavProps) {
  const { data: session } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  return (
    <>
    <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    <header className="h-14 bg-[var(--color-bg-surface)] border-b border-[var(--color-border-default)] flex items-center justify-between px-5 shrink-0 z-20">
      {/* Left section / Breadcrumbs */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <span className="text-[13px] font-medium text-[var(--color-text-tertiary)] hidden md:block">
          DITHub CRM
        </span>
        {title && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-[var(--color-border-strong)] hidden md:block" />
            <h1 className="text-[14px] font-semibold text-[var(--color-text-primary)] truncate">
              {title}
            </h1>
          </>
        )}
      </div>

      {/* Center section / Global Search trigger */}
      <div className="flex-1 max-w-xl mx-4 hidden sm:block">
        <button
          onClick={() => setPaletteOpen(true)}
          className="w-full flex items-center gap-2 pl-3 pr-3 py-1.5 border border-[var(--color-border-default)] rounded text-[13px] text-[var(--color-text-tertiary)] bg-[var(--color-bg-base)] hover:border-[var(--color-brand-accent)] hover:bg-white transition-colors group"
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="flex-1 text-left">Search all records...</span>
          <kbd className="hidden lg:flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-medium bg-white border border-[var(--color-border-default)] rounded group-hover:border-[var(--color-brand-accent)] transition-colors">
            <span className="font-sans">⌘</span>K
          </kbd>
        </button>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-1.5 flex-1 justify-end">
        {/* Quick Add */}
        <button
          onClick={() => toast.success('Quick Add triggered (Mock)')}
          aria-label="Quick Add"
          className="h-7 px-2.5 flex items-center gap-1.5 rounded bg-[var(--color-brand-accent)] text-white hover:bg-[var(--color-brand-accent-hover)] transition-colors shadow-sm mr-2"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="text-xs font-medium hidden lg:block">New</span>
        </button>

        {/* Icons */}
        <div className="flex items-center gap-0.5 border-r border-[var(--color-border-default)] pr-2 mr-2">
          <button onClick={() => toast('Settings opened (Mock)')} className="w-7 h-7 flex items-center justify-center rounded text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] transition-colors">
            <Settings className="w-4 h-4" />
          </button>
          <button onClick={() => toast('Help opened (Mock)')} className="w-7 h-7 flex items-center justify-center rounded text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] transition-colors">
            <HelpCircle className="w-4 h-4" />
          </button>
          <button onClick={() => toast('Notifications opened (Mock)')} className="relative w-7 h-7 flex items-center justify-center rounded text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] transition-colors">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full border border-[var(--color-bg-surface)]"></span>
          </button>
        </div>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 px-1.5 py-1 rounded hover:bg-[var(--color-bg-subtle)] transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-[var(--color-brand-primary)] flex items-center justify-center shadow-sm">
              <User className="w-3 h-3 text-white" />
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 w-56 rounded-md bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] shadow-[var(--shadow-lg)] z-50 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[var(--color-border-default)] bg-[var(--color-bg-base)]">
                <p className="text-[13px] font-semibold text-[var(--color-text-primary)] truncate">
                  {session?.user?.name || 'Admin User'}
                </p>
                <p className="text-[11px] text-[var(--color-text-secondary)] truncate mt-0.5">
                  {session?.user?.email || 'admin@example.com'}
                </p>
              </div>
              <div className="py-1">
                <button
                  onClick={() => signOut({ callbackUrl: '/login' })}
                  className="w-full flex items-center gap-2 px-4 py-1.5 text-[13px] text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
    </>
  )
}
