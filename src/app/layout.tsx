import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Agentic Social Manager',
  description: 'Private AI agent for automated social media management',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-gray-900">
        <header className="border-b">
          <div className="container py-4 flex items-center justify-between">
            <Link href="/" className="font-semibold">Agentic</Link>
            <nav className="flex gap-4 text-sm">
              <Link href="/trends">Trends</Link>
              <Link href="/composer">Composer</Link>
              <Link href="/scheduler">Scheduler</Link>
              <Link href="/settings">Settings</Link>
            </nav>
          </div>
        </header>
        <main className="container py-6">{children}</main>
        <footer className="border-t mt-16">
          <div className="container py-6 text-xs text-gray-500">Personal use only</div>
        </footer>
      </body>
    </html>
  )
}
