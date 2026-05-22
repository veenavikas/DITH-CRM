'use client'

import { useSession, signOut } from 'next-auth/react'
import { Bell, ChevronDown, LogOut, User } from 'lucide-react'
import { useState } from 'react'

interface TopNavProps {
  title?: string
}

export function TopNav({ title }: TopNavProps) {
  const { data: session } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="h-16 bg-[var(--color-bg-surface)] border-b border-[var(--color-border-default)] flex items-center justify-between px-6 shrink-0">
      {/* Page title / breadcrumb */}
      <div>
        {title && (
          <h1 className="text-lg font-semibold text-[var(--color-text-primary)]">{title}</h1>
        )}
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <button
          aria-label="Notifications"
          className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-[var(--color-bg-subtle)] transition-colors"
        >
          <Bell className="w-4 h-4 text-[var(--color-text-secondary)]" />
        </button>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[var(--color-bg-subtle)] transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-[var(--color-brand-accent)] flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-medium text-[var(--color-text-primary)] hidden sm:block">
              {session?.user?.name ?? session?.user?.email}
            </span>
            <ChevronDown className="w-3 h-3 text-[var(--color-text-tertiary)]" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 w-48 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] shadow-[var(--shadow-lg)] z-50 overflow-hidden">
              <div className="px-3 py-2 border-b border-[var(--color-border-default)]">
                <p className="text-xs font-medium text-[var(--color-text-primary)] truncate">
                  {session?.user?.name}
                </p>
                <p className="text-xs text-[var(--color-text-tertiary)] truncate">
                  {session?.user?.email}
                </p>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
