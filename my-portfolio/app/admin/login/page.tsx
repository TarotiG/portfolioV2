'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [showResetLink, setShowResetLink] = useState(false)
    const router = useRouter()

    useEffect(() => {
        let active = true
        fetch('/api/admin/reset-password', { cache: 'no-store' })
            .then((res) => (res.ok ? res.json() : null))
            .then((data: { resetUsed?: boolean } | null) => {
                if (active && data && !data.resetUsed) {
                    setShowResetLink(true)
                }
            })
            .catch(() => {
                // Keep reset link hidden if status cannot be checked
            })
        return () => {
            active = false
        }
    }, [])

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setLoading(true)
        setError('')

        const form = e.currentTarget
        const result = await signIn('credentials', {
            email: (form.elements.namedItem('email') as HTMLInputElement).value,
            password: (form.elements.namedItem('password') as HTMLInputElement).value,
            redirect: false,
        })

        setLoading(false)

        if (!result || result.error) {
            setError('Ongeldige inloggegevens. Controleer je e-mail en wachtwoord.')
            return
        }

        router.push('/admin')
        router.refresh()
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-6 py-12">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F2236] font-mono text-sm font-bold text-white shadow-sm mb-4">
                        TG
                    </span>
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-teal-700 mb-1.5">
                        Portfolio Beheer
                    </p>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Admin inloggen
                    </h1>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200/90 p-7 sm:p-8 shadow-[0_14px_34px_-18px_rgba(15,23,42,0.14)]">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label
                                htmlFor="admin-email"
                                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
                            >
                                E-mailadres
                            </label>
                            <input
                                id="admin-email"
                                name="email"
                                type="email"
                                required
                                autoComplete="email"
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/25 focus:border-teal-700 transition"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="admin-password"
                                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
                            >
                                Wachtwoord
                            </label>
                            <input
                                id="admin-password"
                                name="password"
                                type="password"
                                required
                                autoComplete="current-password"
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/25 focus:border-teal-700 transition"
                            />
                        </div>

                        {error && (
                            <p
                                role="alert"
                                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                            >
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-xl bg-[#0F2236] hover:bg-[#17324e] disabled:opacity-50 py-3 px-4 text-sm font-semibold text-white shadow-xs transition cursor-pointer"
                        >
                            {loading ? 'Inloggen...' : 'Inloggen'}
                        </button>
                    </form>

                    {showResetLink && (
                        <div className="mt-5 pt-4 border-t border-slate-100 text-center">
                            <Link
                                href="/admin/reset-password"
                                className="text-xs font-semibold text-teal-800 hover:text-teal-900 transition"
                            >
                                Wachtwoord vergeten? Eenmalig resetten →
                            </Link>
                        </div>
                    )}
                </div>

                <div className="text-center mt-6">
                    <Link
                        href="/"
                        className="text-xs font-medium text-slate-500 hover:text-slate-900 transition"
                    >
                        ← Terug naar portfolio
                    </Link>
                </div>
            </div>
        </div>
    )
}