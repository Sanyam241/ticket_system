'use client'

import { useState, ChangeEvent, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { createTicket } from '@/lib/api'
import { Priority } from '@/types'
import { AlertCircle, CheckCircle } from 'lucide-react'

interface FormData {
  title: string;
  description: string;
  priority: Priority;
}

export default function CreatePage() {
  const router = useRouter()
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<boolean>(false)
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    priority: 'medium',
  })

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ): void => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Please fill in all required fields')
      return
    }

    if (formData.title.trim().length < 3) {
      setError('Title must be at least 3 characters long')
      return
    }

    if (formData.description.trim().length < 10) {
      setError('Description must be at least 10 characters long')
      return
    }

    try {
      setLoading(true)
      await createTicket(formData.title, formData.description, formData.priority)
      setSuccess(true)
      setFormData({ title: '', description: '', priority: 'medium' })
      
      setTimeout(() => {
        router.push('/')
        router.refresh()
      }, 1500)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-3">Create New Ticket</h1>
          <p className="text-slate-600">Describe your issue and we'll get it sorted</p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden"
        >
          <div className="p-8 space-y-6">
            {/* Success Message */}
            {success && (
              <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-700">
                <CheckCircle size={20} className="shrink-0" />
                <span className="font-medium">Ticket created successfully! Redirecting...</span>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
                <AlertCircle size={20} className="shrink-0" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            {/* Title Input */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-3">
                Ticket Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Brief description of your issue"
                maxLength={100}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-transparent transition-all"
              />
              <p className="text-xs text-slate-500 mt-2">{formData.title.length}/100 characters</p>
            </div>

            {/* Description Input */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-3">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Provide details about the issue..."
                maxLength={1000}
                rows={5}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-transparent transition-all resize-none"
              />
              <p className="text-xs text-slate-500 mt-2">{formData.description.length}/1000 characters</p>
            </div>

            {/* Priority Input */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-3">
                Priority Level
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(['low', 'medium', 'high'] as const).map((priority) => (
                  <label
                    key={priority}
                    className={`relative flex items-center cursor-pointer`}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value={priority}
                      checked={formData.priority === priority}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <div
                      className={`w-full p-3 rounded-lg border-2 transition-all text-center font-medium text-sm ${
                        formData.priority === priority
                          ? priority === 'low'
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                            : priority === 'medium'
                            ? 'border-amber-500 bg-amber-50 text-amber-700'
                            : 'border-red-500 bg-red-50 text-red-700'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {priority.charAt(0).toUpperCase() + priority.slice(1)}
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-slate-50 px-8 py-4 border-t border-slate-200 flex gap-3 justify-end">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-2.5 rounded-lg border border-slate-200 text-slate-700 font-medium hover:bg-slate-100 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || success}
              className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? 'Creating...' : success ? 'Success!' : 'Create Ticket'}
            </button>
          </div>
        </form>

        {/* Help Text */}
        <div className="mt-8 bg-blue-50 rounded-xl border border-blue-200 p-6">
          <h3 className="font-semibold text-blue-900 mb-2">Tips for creating a ticket:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Be clear and specific about your issue</li>
            <li>• Include any error messages you received</li>
            <li>• Provide steps to reproduce the problem</li>
            <li>• Select the appropriate priority level</li>
          </ul>
        </div>
      </div>
    </div>
  )
}