'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

type ResetStatus = {
    available: boolean
    tokenConfigured: boolean
    resetUsed: boolean
    schemaNeedsSync: boolean
}

export default function ResetPasswordPage() {
    const [status, setStatus] = useState<ResetStatus | null>(null)
    const [loadingStatus, setLoadingStatus] = useState(true)

    const [email, setEmail] = useState('')
    const [resetToken, setResetToken] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [successMessage, setSuccessMessage] = useState('')

    useEffect(() => {
        let active = true
        fetch('/api/admin/reset-password', { cache: 'no-store' })
            .then((res) => res.json())
            .then((data: ResetStatus) => {
                if (active) setStatus(data)
            })
            .catch(() => {
                if (active) {
                    setError('Kon de reset-status niet ophalen.')
                }
            })
            .finally(() => {
                if (active) setLoadingStatus(false)
            })
        return () => {
            active = false
        }
    }, [])

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setError('')

        if (newPassword.length < 8) {
            setError('Nieuw wachtwoord moet minimaal 8 tekens bevatten.')
            return
        }

        if (newPassword !== confirmPassword) {
            setError('De wachtwoorden komen niet overeen.')
            return
        }

        setSubmitting(true)
        try {
            const res = await fetch('/api/admin/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email,
                    resetToken,
                    newPassword,
                    confirmPassword,
                }),
            })
            const data = await res.json()

            if (!res.ok) {
                setError(data.error || 'Wachtwoord resetten is mislukt.')
                if (res.status === 403) {
                    setStatus((prev) =>
                        prev ? { ...prev, available: false, resetUsed: true } : prev
                    )
                }
                return
            }

            setSuccessMessage(
                data.message || 'Wachtwoord succesvol gewijzigd.'
            )
            setStatus((prev) =>
                prev ? { ...prev, available: false, resetUsed: true } : prev
            )
            setResetToken('')
            setNewPassword('')
            setConfirmPassword('')
        } catch {
            setError('Netwerkfout bij het opslaan van je nieuwe wachtwoord.')
        } finally {
            setSubmitting(false)
        }
    }

    const inputClass =
        'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/25 focus:border-teal-700 transition'
    const labelClass =
        'block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5'

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-6 py-12">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F2236] font-mono text-sm font-bold text-white shadow-sm mb-4">
                        TG
                    </span>
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-teal-700 mb-1.5">
                        Eenmalig Herstel
                    </p>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Admin wachtwoord resetten
                    </h1>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200/90 p-7 sm:p-8 shadow-[0_14px_34px_-18px_rgba(15,23,42,0.14)]">
                    {loadingStatus ? (
                        <p className="text-sm text-slate-500 text-center py-6">
                            Reset-status controleren...
                        </p>
                    ) : successMessage ? (
                        <div className="space-y-5 text-center">
                            <div className="mx-auto h-11 w-11 rounded-full bg-teal-700/10 text-teal-800 flex items-center justify-center font-bold text-lg">
                                ✓
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-base font-bold text-slate-900">
                                    Wachtwoord bijgewerkt
                                </h2>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                    {successMessage}
                                </p>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                    Tip: verwijder{' '}
                                    <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">
                                        PASSWORD_RESET_TOKEN
                                    </code>{' '}
                                    ook weer uit je Vercel Environment Variables.
                                </p>
                            </div>
                            <Link
                                href="/admin/login"
                                className="inline-flex w-full items-center justify-center rounded-xl bg-[#0F2236] hover:bg-[#17324e] py-3 px-4 text-sm font-semibold text-white transition"
                            >
                                Naar inlogpagina →
                            </Link>
                        </div>
                    ) : status?.resetUsed ? (
                        <div className="space-y-5 text-center">
                            <div className="mx-auto h-11 w-11 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-mono text-sm font-bold">
                                🔒
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-base font-bold text-slate-900">
                                    Eenmalige reset al gebruikt
                                </h2>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                    Het admin-wachtwoord is al eenmalig gewijzigd. Deze pagina is daarom definitief vergrendeld.
                                </p>
                            </div>
                            <Link
                                href="/admin/login"
                                className="inline-flex w-full items-center justify-center rounded-xl bg-[#0F2236] hover:bg-[#17324e] py-3 px-4 text-sm font-semibold text-white transition"
                            >
                                Terug naar inloggen
                            </Link>
                        </div>
                    ) : status?.schemaNeedsSync ? (
                        <div className="space-y-4">
                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950 space-y-1.5 leading-relaxed">
                                <p className="font-bold">Database-schema eerst bijwerken</p>
                                <p>
                                    Voer eenmalig{' '}
                                    <code className="font-mono bg-amber-100 px-1.5 py-0.5 rounded">
                                        npx prisma db push
                                    </code>{' '}
                                    uit om de <code className="font-mono">AdminCredential</code>-tabel aan te maken.
                                </p>
                            </div>
                            <Link
                                href="/admin/login"
                                className="inline-flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white hover:bg-slate-50 py-2.5 px-4 text-sm font-semibold text-slate-700 transition"
                            >
                                Terug naar inloggen
                            </Link>
                        </div>
                    ) : !status?.tokenConfigured ? (
                        <div className="space-y-5">
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 space-y-2 leading-relaxed">
                                <p className="font-bold text-slate-900">
                                    Reset-token nog niet ingesteld
                                </p>
                                <p>
                                    Om misbruik te voorkomen is een eenmalige beveiligingscode vereist:
                                </p>
                                <ol className="list-decimal list-inside space-y-1 text-slate-600">
                                    <li>
                                        Voeg <code className="font-mono bg-white px-1 py-0.5 rounded border border-slate-200">PASSWORD_RESET_TOKEN</code> toe in Vercel → Settings → Environment Variables.
                                    </li>
                                    <li>Herdeploy de app en open deze pagina opnieuw.</li>
                                    <li>Stel je nieuwe wachtwoord eenmalig in en verwijder de token daarna weer.</li>
                                </ol>
                            </div>
                            <Link
                                href="/admin/login"
                                className="inline-flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white hover:bg-slate-50 py-2.5 px-4 text-sm font-semibold text-slate-700 transition"
                            >
                                Terug naar inloggen
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <p className="text-xs text-slate-600 leading-relaxed pb-2 border-b border-slate-100">
                                Vul je admin e-mailadres, je ingestelde{' '}
                                <code className="font-mono text-teal-800">PASSWORD_RESET_TOKEN</code> en je nieuwe wachtwoord in. Na opslaan wordt deze optie direct vergrendeld.
                            </p>

                            <div>
                                <label htmlFor="reset-email" className={labelClass}>
                                    Admin e-mailadres
                                </label>
                                <input
                                    id="reset-email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label htmlFor="reset-token" className={labelClass}>
                                    Eenmalige reset-token
                                </label>
                                <input
                                    id="reset-token"
                                    type="password"
                                    required
                                    autoComplete="off"
                                    value={resetToken}
                                    onChange={(e) => setResetToken(e.target.value)}
                                    className={`${inputClass} font-mono`}
                                />
                            </div>

                            <div>
                                <label htmlFor="new-password" className={labelClass}>
                                    Nieuw wachtwoord (min. 8 tekens)
                                </label>
                                <input
                                    id="new-password"
                                    type="password"
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label htmlFor="confirm-password" className={labelClass}>
                                    Bevestig nieuw wachtwoord
                                </label>
                                <input
                                    id="confirm-password"
                                    type="password"
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className={inputClass}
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
                                disabled={submitting}
                                className="w-full rounded-xl bg-[#0F2236] hover:bg-[#17324e] disabled:opacity-50 py-3 px-4 text-sm font-semibold text-white shadow-xs transition cursor-pointer"
                            >
                                {submitting
                                    ? 'Wachtwoord opslaan...'
                                    : 'Wachtwoord eenmalig wijzigen'}
                            </button>
                        </form>
                    )}
                </div>

                <div className="text-center mt-6">
                    <Link
                        href="/admin/login"
                        className="text-xs font-medium text-slate-500 hover:text-slate-900 transition"
                    >
                        ← Terug naar inloggen
                    </Link>
                </div>
            </div>
        </div>
    )
}
