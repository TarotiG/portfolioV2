'use client'

import { useState } from 'react'
import { addCertificate } from '@/app/admin/actions'

export default function CertificateForm() {
    const [loading, setLoading] = useState(false)
    const [feedback, setFeedback] = useState<{
        type: 'success' | 'error'
        text: string
    } | null>(null)

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setLoading(true)
        setFeedback(null)

        const form = e.currentTarget
        try {
            const formData = new FormData(form)
            await addCertificate(formData)
            form.reset()
            setFeedback({
                type: 'success',
                text: 'Certificaat succesvol toegevoegd!',
            })
        } catch (err) {
            setFeedback({
                type: 'error',
                text:
                    err instanceof Error
                        ? err.message
                        : 'Certificaat opslaan mislukt.',
            })
        } finally {
            setLoading(false)
        }
    }

    const inputClass =
        'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/25 focus:border-teal-700 transition'
    const labelClass =
        'block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5'

    return (
        <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-5 mb-6"
        >
            <div className="pb-4 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900">
                    Nieuw certificaat toevoegen
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                    Upload een afbeelding of PDF van een behaald certificaat.
                </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="cert-name" className={labelClass}>
                        Naam
                    </label>
                    <input
                        id="cert-name"
                        name="name"
                        required
                        className={inputClass}
                    />
                </div>

                <div>
                    <label htmlFor="cert-date" className={labelClass}>
                        Datum behaald
                    </label>
                    <input
                        id="cert-date"
                        name="issueDate"
                        type="date"
                        required
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label htmlFor="cert-desc" className={labelClass}>
                    Beschrijving
                </label>
                <textarea
                    id="cert-desc"
                    name="description"
                    required
                    rows={3}
                    className={inputClass}
                />
            </div>

            <div>
                <label htmlFor="cert-file" className={labelClass}>
                    Certificaat bestand (afbeelding of PDF)
                </label>
                <input
                    id="cert-file"
                    name="file"
                    type="file"
                    required
                    accept="image/*,application/pdf"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-4 file:py-1.5 file:px-3.5 file:rounded-lg file:border-0 file:bg-[#0F2236] file:text-white file:text-xs file:font-semibold file:cursor-pointer"
                />
            </div>

            {feedback && (
                <p
                    role="status"
                    className={`rounded-xl px-4 py-2.5 text-xs font-medium border ${
                        feedback.type === 'success'
                            ? 'bg-teal-50 border-teal-200 text-teal-900'
                            : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                >
                    {feedback.text}
                </p>
            )}

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={loading}
                    className="rounded-xl bg-[#0F2236] hover:bg-[#17324e] disabled:opacity-50 px-6 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
                >
                    {loading ? 'Opslaan...' : 'Certificaat toevoegen'}
                </button>
            </div>
        </form>
    )
}