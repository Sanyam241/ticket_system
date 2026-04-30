'use client'

import { useState, useEffect, ChangeEvent , use} from 'react'
import { useRouter } from 'next/navigation'
import { getTicketById, updateTicket, resolveTicket, deleteTicket } from '@/lib/api'
import { Ticket, Priority } from '@/types'
import { ArrowLeft, Edit2, Save, X, AlertCircle, CheckCircle, Trash2, Clock } from 'lucide-react'

interface TicketDetailPageProps {
  params: Promise<{  
    id: string
  }>
}

interface EditFormData {
  title: string
  description: string
  priority: Priority
}

export default function TicketDetailPage({ params }: TicketDetailPageProps) {
  const router = useRouter()
 const { id } = use(params)  

  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState<boolean>(false)
  const [isSaving, setIsSaving] = useState<boolean>(false)
  const [editData, setEditData] = useState<EditFormData>({
    title: '',
    description: '',
    priority: 'medium',
  })

  useEffect(() => {
    fetchTicket()
  }, [id])

  const fetchTicket = async (): Promise<void> => {
    try {
      setLoading(true)
      const response = await getTicketById(id)
      
      // Validate the response exists
      if (!response) {
        throw new Error('No ticket data returned from API')
      }
      
      // Handle different API response structures
      // Support both { data: {...} } and direct object responses
      const ticketData = response.ticket || response.data || response
      
      // Validate the extracted data is valid
      if (!ticketData || typeof ticketData !== 'object') {
        throw new Error('Invalid ticket data structure from API')
      }
      
      // Type guard - ensure required fields exist
      if (!ticketData.title) {
        throw new Error('Ticket is missing required fields')
      }
      
      setTicket(ticketData as Ticket)
      setEditData({
        title: ticketData.title || '',
        description: ticketData.description || '',
        priority: ticketData.priority || 'medium',
      })
      setError(null)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred while fetching ticket'
      setError(errorMessage)
      console.error('Fetch ticket error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleEditChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ): void => {
    const { name, value } = e.target
    setEditData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSave = async (): Promise<void> => {
    if (!ticket) return

    try {
      setIsSaving(true)
      await updateTicket(id, editData.title, editData.description, editData.priority)
      setIsEditing(false)
      await fetchTicket()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      alert(`Error updating ticket: ${errorMessage}`)
    } finally {
      setIsSaving(false)
    }
  }

  const handleResolve = async (): Promise<void> => {
    if (!confirm('Mark this ticket as resolved?')) return

    try {
      await resolveTicket(id)
      await fetchTicket()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      alert(`Error resolving ticket: ${errorMessage}`)
    }
  }

  const handleDelete = async (): Promise<void> => {
    if (!confirm('Are you sure you want to delete this ticket? This action cannot be undone.')) return

    try {
      await deleteTicket(id)
      router.push('/')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      alert(`Error deleting ticket: ${errorMessage}`)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full border-4 border-slate-200 border-t-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-slate-600 font-medium">Loading ticket details...</p>
        </div>
      </div>
    )
  }

  if (error || !ticket) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-6 max-w-md w-full">
          <div className="flex gap-4">
            <AlertCircle className="text-red-600 shrink-0" />
            <div>
              <h3 className="font-bold text-red-900 mb-1">Error</h3>
              <p className="text-red-700 text-sm">{error || 'Ticket not found'}</p>
              <button
                onClick={() => router.push('/')}
                className="mt-3 text-sm font-medium text-red-600 hover:text-red-700"
              >
                Back to all tickets
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const priorityConfig = {
    low: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
    medium: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200' },
    high: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200' },
  }

  const statusConfig = {
    open: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200' },
    resolved: { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200' },
  }

  const priorityStyle = priorityConfig[ticket.priority]
  const statusStyle = statusConfig[ticket.status]

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header with back button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-colors"
      >
        <ArrowLeft size={18} />
        Back to tickets
      </button>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
        {/* Status Bar */}
        <div className={`${statusStyle.bg} border-b ${statusStyle.border} px-8 py-4`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {ticket.status === 'resolved' ? (
                <CheckCircle size={24} className={statusStyle.text} />
              ) : (
                <Clock size={24} className={statusStyle.text} />
              )}
              <div>
                <p className={`font-semibold ${statusStyle.text}`}>
                  {ticket.status === 'open' ? 'Open' : 'Resolved'}
                </p>
                <p className={`text-sm ${statusStyle.text} opacity-75`}>
                  Created {new Date(ticket.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className={`px-4 py-2 rounded-full ${priorityStyle.bg} border ${priorityStyle.border} font-semibold ${priorityStyle.text}`}>
              {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)} Priority
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {!isEditing ? (
            <>
              {/* View Mode */}
              <div className="space-y-6">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 mb-2">{ticket.title}</h1>
                  <p className="text-slate-600 whitespace-pre-wrap">{ticket.description}</p>
                </div>

                {/* Meta Info */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-t border-slate-200">
                  <div>
                    <p className="text-xs text-slate-500 font-semibold mb-1">STATUS</p>
                    <p className="font-medium text-slate-900">{ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-semibold mb-1">PRIORITY</p>
                    <p className="font-medium text-slate-900">{ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-semibold mb-1">CREATED</p>
                    <p className="font-medium text-slate-900">{new Date(ticket.created_at).toLocaleDateString()}</p>
                  </div>
                  {ticket.updated_at && (
                    <div>
                      <p className="text-xs text-slate-500 font-semibold mb-1">UPDATED</p>
                      <p className="font-medium text-slate-900">{new Date(ticket.updated_at).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Edit Mode */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">Title</label>
                  <input
                    type="text"
                    name="title"
                    value={editData.title}
                    onChange={handleEditChange}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">Description</label>
                  <textarea
                    name="description"
                    value={editData.description}
                    onChange={handleEditChange}
                    rows={6}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">Priority</label>
                  <select
                    name="priority"
                    value={editData.priority}
                    onChange={handleEditChange}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Actions Footer */}
        <div className="bg-slate-50 px-8 py-4 border-t border-slate-200 flex gap-3 justify-between items-center flex-wrap">
          <div className="flex gap-3">
            {ticket.status === 'open' && (
              <button
                onClick={handleResolve}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-green-500 text-white font-medium hover:shadow-lg transition-all"
              >
                <CheckCircle size={16} />
                Mark Resolved
              </button>
            )}
            <button
              onClick={() => {
                if (isEditing) {
                  setIsEditing(false)
                } else {
                  setIsEditing(true)
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 text-slate-700 font-medium hover:bg-slate-100 transition-all"
            >
              {isEditing ? (
                <>
                  <X size={16} />
                  Cancel
                </>
              ) : (
                <>
                  <Edit2 size={16} />
                  Edit
                </>
              )}
            </button>
            <button
              onClick={handleDelete}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-red-200 text-red-600 font-medium hover:bg-red-50 transition-all"
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>

          {isEditing && (
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:shadow-lg disabled:opacity-50 transition-all"
            >
              <Save size={16} />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}