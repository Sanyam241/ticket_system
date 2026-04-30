import './globals.css'
import Link from 'next/link'
import { ReactNode } from 'react'

export const metadata = {
  title: 'Ticket Management',
  description: 'Simple ticket management system',
}

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 min-h-screen">
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 shadow-sm">
          <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
            <Link href="/" className="group flex items-center gap-3">
             
              <h1 className="text-2xl font-bold bg-gray-950 bg-clip-text text-transparent">TicketHub</h1>
            </Link>
            
            <div className="flex gap-1 bg-slate-100 rounded-full p-1">
              <Link 
                href="/" 
                className="px-6 py-2 rounded-full text-sm font-medium text-slate-700 hover:text-blue-600 hover:bg-white transition-all duration-200"
              >
                All Tickets
              </Link>
              <Link 
                href="/create" 
                className="px-6 py-2 rounded-full text-sm font-medium text-white bg-blue-600 hover:shadow-lg transition-all duration-200"
              >
                + Create
              </Link>
            </div>
          </div>
        </nav>
        
        <main className="max-w-6xl mx-auto px-6 py-8">
          {children}
        </main>

        
      </body>
    </html>
  )
}