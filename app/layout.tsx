import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/Providers'

export const metadata: Metadata = {
  title: 'DITHub CRM — The CRM built for agencies, not enterprises',
  description:
    'A full-stack, agency-focused CRM that eliminates every major pain point. Simple, beautiful, AI-native, and instantly usable.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[var(--color-bg-base)]">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
