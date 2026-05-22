import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'

export default async function Home() {
  const session = await auth()
  
  if (session) {
    redirect('/dashboard')
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[var(--color-bg-base)]">
      <div className="max-w-md w-full p-8 text-center space-y-6">
        <div className="w-16 h-16 bg-[var(--color-brand-accent)] rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-orange-200">
          <span className="text-3xl font-bold text-white">D</span>
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-[var(--color-text-primary)] font-display tracking-tight">
            DITHub CRM
          </h1>
          <p className="text-[var(--color-text-secondary)] text-lg">
            The CRM built for agencies, not enterprises.
          </p>
        </div>
        <div className="pt-4">
          <a
            href="/login"
            className="inline-flex items-center justify-center px-8 py-3 bg-[var(--color-brand-accent)] text-white font-semibold rounded-xl hover:bg-[var(--color-brand-accent-hover)] transition-all shadow-md hover:shadow-lg"
          >
            Go to Dashboard
          </a>
        </div>
      </div>
    </div>
  )
}
