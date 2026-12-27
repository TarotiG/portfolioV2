'use client'

import { useState } from 'react'
import { deleteCertificate } from '@/app/admin/actions'
import type { PortfolioCertificate } from '@/types'

type Props = {
    certificates: PortfolioCertificate[]
}

export default function CertificateList({ certificates }: Props) {
    const [deletingId, setDeletingId] = useState<string | null>(null)

    if (certificates.length === 0) {
        return (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">
                Nog geen certificaten toegevoegd.
            </div>
        )
    }

    async function handleDelete(id: string) {
        setDeletingId(id)
        try {
            await deleteCertificate(id)
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <div className="space-y-3">
            {certificates.map((cert) => (
                <div
                    key={cert.id}
                    className="rounded-2xl bg-white border border-slate-200/90 p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                    <div className="space-y-1">
                        <h4 className="font-bold text-slate-900 text-sm">{cert.name}</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                            {cert.description}
                        </p>
                        <p className="font-mono text-[11px] text-teal-700 pt-1">
                            {new Date(cert.issueDate).toLocaleDateString('nl-NL', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                            })}
                        </p>
                    </div>
                    <button
                        type="button"
                        disabled={deletingId === cert.id}
                        onClick={() => handleDelete(cert.id)}
                        className="self-start rounded-lg border border-red-200 bg-white hover:bg-red-50 disabled:opacity-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition cursor-pointer shrink-0"
                    >
                        {deletingId === cert.id ? 'Bezig...' : 'Verwijderen'}
                    </button>
                </div>
            ))}
        </div>
    )
}