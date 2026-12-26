'use client'

import { useState } from 'react'
import Image from 'next/image'
import type { Certificate } from '@prisma/client'

type Props = {
    certificates: Certificate[]
}

export default function Certificates({ certificates }: Props) {
    const [current, setCurrent] = useState(0)

    function prev() {
        setCurrent((i) => (i === 0 ? certificates.length - 1 : i - 1))
    }

    function next() {
        setCurrent((i) => (i === certificates.length - 1 ? 0 : i + 1))
    }

    return (
        <section id="certificates" className="py-24 bg-slate-50 scroll-mt-16">
            <div className="max-w-5xl mx-auto px-6">
                {/* Section header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
                    <div>
                        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-teal-700 mb-3">
                            03 / Certificeringen
                        </p>
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-slate-900">
                            Behaalde certificaten
                        </h2>
                    </div>

                    {certificates.length > 0 && (
                        <p className="font-mono text-xs text-slate-500">
                            {String(current + 1).padStart(2, '0')} /{' '}
                            {String(certificates.length).padStart(2, '0')}
                        </p>
                    )}
                </div>

                {certificates.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 px-8 py-14 text-center">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 border border-slate-200 text-slate-500">
                            <svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={1.75}
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 3l7.5 3v6c0 4.6-3.1 8.4-7.5 9.75C7.6 20.4 4.5 16.6 4.5 12V6L12 3z"
                                />
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M9.25 12.25l2 2 4-4.25"
                                />
                            </svg>
                        </div>
                        <h3 className="text-base font-semibold text-slate-900">
                            Certificatenoverzicht in opbouw
                        </h3>
                        <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
                            Behaalde certificeringen — waaronder TMAP Next en relevante engineering-certificaten — worden hier binnenkort weergegeven.
                        </p>
                    </div>
                ) : (
                    <div className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_14px_34px_-18px_rgba(15,23,42,0.14)] overflow-hidden">
                        {/* Image frame */}
                        <div className="relative bg-slate-100/80 p-6 sm:p-10 border-b border-slate-200/70">
                            <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-white shadow-xs ring-1 ring-slate-200/70">
                                <Image
                                    src={`/api/certificates/${certificates[current].id}/image`}
                                    alt={certificates[current].name}
                                    fill
                                    className="object-contain p-4"
                                />
                            </div>

                            {certificates.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={prev}
                                        aria-label="Vorig certificaat"
                                        className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/95 border border-slate-200 text-slate-700 hover:text-slate-900 hover:border-slate-300 shadow-sm flex items-center justify-center transition cursor-pointer"
                                    >
                                        <svg
                                            className="w-5 h-5"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M15 19l-7-7 7-7"
                                            />
                                        </svg>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={next}
                                        aria-label="Volgend certificaat"
                                        className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/95 border border-slate-200 text-slate-700 hover:text-slate-900 hover:border-slate-300 shadow-sm flex items-center justify-center transition cursor-pointer"
                                    >
                                        <svg
                                            className="w-5 h-5"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M9 5l7 7-7 7"
                                            />
                                        </svg>
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Metadata & dots */}
                        <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                            <div>
                                <p className="font-mono text-xs text-teal-700 font-medium">
                                    Behaald op{' '}
                                    {new Date(
                                        certificates[current].issueDate
                                    ).toLocaleDateString('nl-NL', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                    })}
                                </p>
                                <h3 className="text-xl font-bold tracking-tight text-slate-900 mt-1">
                                    {certificates[current].name}
                                </h3>
                                <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
                                    {certificates[current].description}
                                </p>
                            </div>

                            {certificates.length > 1 && (
                                <div className="flex items-center gap-2 shrink-0">
                                    {certificates.map((cert, i) => (
                                        <button
                                            key={cert.id}
                                            type="button"
                                            aria-label={`Toon certificaat ${i + 1}`}
                                            onClick={() => setCurrent(i)}
                                            className={`h-2 rounded-full transition-all cursor-pointer ${
                                                i === current
                                                    ? 'w-7 bg-teal-700'
                                                    : 'w-2 bg-slate-300 hover:bg-slate-400'
                                            }`}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </section>
    )
}