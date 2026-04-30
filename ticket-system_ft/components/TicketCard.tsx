import Link from 'next/link'
import { Ticket } from '@/types'
import {  Trash2, CheckCircle2 } from 'lucide-react'

interface TicketCardProps {
  ticket: Ticket;
  onResolve: (ticketId: string) => void;
  onDelete: (ticketId: string) => void;
}

export default function TicketCard({ 
  ticket, 
  onResolve, 
  onDelete 
}: TicketCardProps) {
  const priorityConfig = {
    low: { 
      bg: 'bg-emerald-50', 
      badge: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
      icon: '●'
    },
    medium: { 
      bg: 'bg-amber-50', 
      badge: 'bg-amber-100 text-amber-700 border border-amber-200',
      icon: '●'
    },
    high: { 
      bg: 'bg-red-50', 
      badge: 'bg-red-100 text-red-700 border border-red-200',
      icon: '●'
    },
  }

  const statusConfig = {
    open: { 
      badge: 'bg-blue-100 text-blue-700 border border-blue-200',
      label: 'Open'
    },
    resolved: { 
      badge: 'bg-slate-100 text-slate-600 border border-slate-200',
      label: 'Resolved'
    },
  }

  const config = priorityConfig[ticket.priority]
  const status = statusConfig[ticket.status]

  return (
    <Link href={`/tickets/${ticket._id}`}>
      <div className={`group relative ${config.bg} rounded-2xl border border-slate-200 p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer overflow-hidden`}>
        {/* Gradient background on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-slate-100/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-3">
            <div className="flex-1 pr-4">
              <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                {ticket.title}
              </h3>
            </div>
            <div className="flex gap-2 shrink-0">
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${config.badge}`}>
                {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
              </span>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${status.badge}`}>
                {status.label}
              </span>
            </div>
          </div>

          <p className="text-slate-600 text-sm mb-4 line-clamp-2">
            {ticket.description}
          </p>

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">
              {new Date(ticket.created_at).toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                year: 'numeric'
              })}
            </span>
            
            <div className="flex gap-2">
              {ticket.status === 'open' && (
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    onResolve(ticket._id)
                  }}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-semibold hover:shadow-lg hover:scale-105 transition-all duration-200"
                >
                  <CheckCircle2 size={14} />
                  Resolve
                </button>
              )}
              <button
                onClick={(e) => {
                  e.preventDefault()
                  onDelete(ticket._id)
                }}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-red-100 hover:text-red-600 transition-all duration-200"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Corner accent */}
        <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-200/10 to-indigo-200/10 rounded-full -translate-y-10 translate-x-10 group-hover:scale-150 transition-transform duration-300" />
      </div>
    </Link>
  )
}