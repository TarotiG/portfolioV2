'use client'

import { useState } from 'react'
import { updateSiteContent } from '@/app/admin/actions'
import { DEFAULT_SITE_CONTENT } from '@/lib/site-defaults'
import type { SiteContentData } from '@/types'

type Props = {
    initialContent: SiteContentData
}

export default function SiteContentForm({ initialContent }: Props) {
    const [heroDescription, setHeroDescription] = useState(
        initialContent.heroDescription
    )
    const [contactDescription, setContactDescription] = useState(
        initialContent.contactDescription
    )
    const [saving, setSaving] = useState(false)
    const [feedback, setFeedback] = useState<{
        type: 'success' | 'error'
        text: string
    } | null>(null)

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setSaving(true)
        setFeedback(null)

        try {
            await updateSiteContent({ heroDescription, contactDescription })
            setFeedback({
                type: 'success',
                text: 'Teksten opgeslagen en direct bijgewerkt op je portfolio.',
            })
        } catch (err) {
            setFeedback({
                type: 'error',
                text:
                    err instanceof Error
                        ? err.message
                        : 'Opslaan mislukt. Controleer of het database-schema is bijgewerkt.',
            })
        } finally {
            setSaving(false)
        }
    }

    function handleRestoreDefaults() {
        setHeroDescription(DEFAULT_SITE_CONTENT.heroDescription)
        setContactDescription(DEFAULT_SITE_CONTENT.contactDescription)
        setFeedback(null)
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-5"
        >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                    <h3 className="text-base font-bold text-slate-900">
                        Hero &amp; Contact teksten
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Pas de introductietekst in je Hero-sectie en de uitnodiging in je Contact-sectie aan.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={handleRestoreDefaults}
                    className="text-xs font-medium text-slate-500 hover:text-slate-800 transition cursor-pointer"
                >
                    Herstel standaardteksten
                </button>
            </div>

            <div>
                <label
                    htmlFor="hero-description"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
                >
                    Hero beschrijving
                </label>
                <textarea
                    id="hero-description"
                    required
                    rows={3}
                    value={heroDescription}
                    onChange={(e) => setHeroDescription(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-teal-700/25 focus:border-teal-700 transition"
                />
            </div>

            <div>
                <label
                    htmlFor="contact-description"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
                >
                    Contact beschrijving
                </label>
                <textarea
                    id="contact-description"
                    required
                    rows={3}
                    value={contactDescription}
                    onChange={(e) => setContactDescription(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-teal-700/25 focus:border-teal-700 transition"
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
                    disabled={saving}
                    className="rounded-xl bg-[#0F2236] hover:bg-[#17324e] disabled:opacity-50 px-5 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
                >
                    {saving ? 'Opslaan...' : 'Teksten opslaan'}
                </button>
            </div>
        </form>
    )
}
