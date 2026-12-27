'use client'

import { useEffect, useState } from 'react'
import type { PortfolioProject } from '@/types'

type DemoRunState = 'idle' | 'loading' | 'running'

type Props = {
    project: PortfolioProject
    onExit: () => void
}

function formatTimer(seconds: number) {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0')
    const s = String(seconds % 60).padStart(2, '0')
    return `${m}:${s}`
}

export default function LiveDemoPanel({ project, onExit }: Props) {
    const [runState, setRunState] = useState<DemoRunState>('idle')
    const [runKey, setRunKey] = useState(0)
    const [elapsed, setElapsed] = useState(0)
    const [copiedLink, setCopiedLink] = useState(false)

    // Session timer while demo is active
    useEffect(() => {
        if (runState !== 'running') return
        const id = window.setInterval(() => {
            setElapsed((prev) => prev + 1)
        }, 1000)
        return () => window.clearInterval(id)
    }, [runState])

    const demoUrl = project.demoUrl?.trim() || ''
    const headerTitle = project.demoTitle?.trim() || project.name
    const headerDescription =
        project.demoDescription?.trim() || project.description

    function handleStart() {
        if (!demoUrl) return
        setElapsed(0)
        setRunKey((k) => k + 1)
        setRunState('loading')
    }

    function handleStop() {
        setRunState('idle')
        setElapsed(0)
    }

    function handleRestart() {
        if (!demoUrl) return
        setElapsed(0)
        setRunKey((k) => k + 1)
        setRunState('loading')
    }

    async function handleCopyShareLink() {
        try {
            const shareUrl = `${window.location.origin}/?demo=${encodeURIComponent(project.id)}`
            await navigator.clipboard.writeText(shareUrl)
            setCopiedLink(true)
            window.setTimeout(() => setCopiedLink(false), 2200)
        } catch {
            // Clipboard unavailable in restricted contexts
        }
    }

    return (
        <section
            aria-label={`Live Demo: ${headerTitle}`}
            data-testid="live-demo-panel"
            className="flex-1 min-w-0 flex flex-col h-full bg-slate-100/70 overflow-hidden"
        >
            {/* COMPONENT 1: Framework Header */}
            <div className="bg-white border-b border-slate-200 px-5 sm:px-7 py-5 shrink-0">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
                                Live Framework Demo
                            </span>
                            <span className="text-slate-300">·</span>
                            <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                {project.personalProject ? 'Persoonlijk' : 'Zakelijk'}
                            </span>
                        </div>

                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                            {headerTitle}
                        </h1>

                        <p className="text-sm text-slate-600 leading-relaxed max-w-3xl whitespace-pre-line">
                            {headerDescription}
                        </p>

                        {project.technologies.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                                {project.technologies.map((tech) => (
                                    <span
                                        key={tech.id}
                                        className="font-mono text-[11px] font-medium text-slate-600 bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md"
                                    >
                                        {tech.technologyName}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Top-right actions: Share link + Exit */}
                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={handleCopyShareLink}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 transition cursor-pointer"
                            title="Kopieer directe link naar deze live demo"
                        >
                            <svg
                                className="w-3.5 h-3.5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                                />
                            </svg>
                            <span>{copiedLink ? 'Link gekopieerd!' : 'Deel link'}</span>
                        </button>

                        <button
                            type="button"
                            data-testid="exit-demo-header-btn"
                            onClick={onExit}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition cursor-pointer"
                            title="Sluit live demo en ga terug naar portfolio (Esc)"
                        >
                            <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                            <span>Sluit demo</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* CONTROL BAR BETWEEN COMPONENT 1 & 2 */}
            <div className="bg-slate-50 border-b border-slate-200 px-5 sm:px-7 py-3 shrink-0 flex flex-wrap items-center justify-between gap-3">
                {/* Status & Timer */}
                <div className="flex items-center gap-3 text-xs">
                    <span
                        data-testid="demo-status-label"
                        className="inline-flex items-center gap-2 font-mono font-medium text-slate-600"
                    >
                        <span
                            className={`h-2.5 w-2.5 rounded-full ${
                                runState === 'running'
                                    ? 'bg-teal-600 animate-pulse'
                                    : runState === 'loading'
                                    ? 'bg-amber-500 animate-pulse'
                                    : 'bg-slate-400'
                            }`}
                        />
                        {runState === 'idle' && 'Gereed — nog niet gestart'}
                        {runState === 'loading' && 'Live demo wordt gestart...'}
                        {runState === 'running' && 'Live demo actief'}
                    </span>

                    {runState === 'running' && (
                        <span className="font-mono text-xs px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 tabular-nums">
                            {formatTimer(elapsed)}
                        </span>
                    )}
                </div>

                {/* Start / Stop / Restart / Open External */}
                <div className="flex flex-wrap items-center gap-2">
                    {runState === 'idle' ? (
                        <button
                            type="button"
                            data-testid="start-demo-btn"
                            onClick={handleStart}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#0F2236] hover:bg-[#17324e] px-4 py-2 text-xs font-semibold text-white shadow-xs transition cursor-pointer"
                        >
                            <svg
                                className="w-3.5 h-3.5 text-teal-300"
                                fill="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path d="M8 5v14l11-7z" />
                            </svg>
                            <span>Start live demo</span>
                        </button>
                    ) : (
                        <>
                            <button
                                type="button"
                                data-testid="stop-demo-btn"
                                onClick={handleStop}
                                className="inline-flex items-center gap-2 rounded-lg border border-red-300 bg-white hover:bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 transition cursor-pointer"
                            >
                                <svg
                                    className="w-3.5 h-3.5"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <rect x="6" y="6" width="12" height="12" rx="1.5" />
                                </svg>
                                <span>Stop demo</span>
                            </button>

                            <button
                                type="button"
                                data-testid="restart-demo-btn"
                                onClick={handleRestart}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition cursor-pointer"
                            >
                                <svg
                                    className="w-3.5 h-3.5"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                    />
                                </svg>
                                <span>Herstart</span>
                            </button>
                        </>
                    )}

                    {demoUrl && (
                        <a
                            href={demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition"
                            title="Open mini web-app in nieuw tabblad"
                        >
                            <span>Nieuw tabblad</span>
                            <svg
                                className="w-3.5 h-3.5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                />
                            </svg>
                        </a>
                    )}
                </div>
            </div>

            {/* COMPONENT 2: Mini Web-App Viewport */}
            <div className="flex-1 p-4 sm:p-5 min-h-0 flex flex-col">
                <div className="flex-1 min-h-0 rounded-2xl border border-slate-200/90 bg-white shadow-sm overflow-hidden flex flex-col">
                    {/* Browser frame bar */}
                    <div className="px-4 py-2 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between gap-3 text-xs shrink-0">
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="inline-flex gap-1.5 shrink-0">
                                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                            </span>
                            <span className="font-mono text-[11px] text-slate-500 truncate ml-1">
                                {demoUrl}
                            </span>
                        </div>
                        <span className="font-mono text-[11px] text-slate-400 shrink-0">
                            {runState === 'idle'
                                ? 'iframe · standby'
                                : runState === 'loading'
                                ? 'iframe · laden'
                                : 'iframe · actief'}
                        </span>
                    </div>

                    {/* Viewport content */}
                    <div className="relative flex-1 min-h-0 bg-slate-50">
                        {runState === 'idle' ? (
                            <div
                                data-testid="demo-standby-state"
                                className="h-full flex flex-col items-center justify-center text-center p-8 sm:p-12"
                            >
                                <div className="h-14 w-14 rounded-2xl bg-teal-700/[0.08] border border-teal-800/15 flex items-center justify-center mb-5 text-teal-800">
                                    <svg
                                        className="w-7 h-7"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth={1.75}
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                                        />
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                        />
                                    </svg>
                                </div>
                                <h2 className="text-lg font-bold text-slate-900 mb-2">
                                    Mini web-app staat klaar
                                </h2>
                                <p className="text-sm text-slate-600 max-w-md leading-relaxed mb-7">
                                    De live demo wordt pas gestart zodra je op{' '}
                                    <strong className="text-slate-900">Start live demo</strong>{' '}
                                    klikt. Zo blijft de pagina snel en kun je de sessie op elk moment stoppen of opnieuw starten.
                                </p>
                                <button
                                    type="button"
                                    onClick={handleStart}
                                    className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 px-6 py-3 text-sm font-semibold text-white shadow-xs transition cursor-pointer"
                                >
                                    <svg
                                        className="w-4 h-4"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M8 5v14l11-7z" />
                                    </svg>
                                    <span>Start live demo</span>
                                </button>
                            </div>
                        ) : (
                            <>
                                {runState === 'loading' && (
                                    <div className="absolute inset-0 z-10 bg-white/95 flex flex-col items-center justify-center text-center p-6">
                                        <div className="h-9 w-9 rounded-full border-2 border-slate-200 border-t-teal-700 animate-spin mb-4" />
                                        <p className="text-sm font-semibold text-slate-900">
                                            Mini web-app wordt geladen...
                                        </p>
                                        <p className="font-mono text-xs text-slate-500 mt-1">
                                            {demoUrl}
                                        </p>
                                    </div>
                                )}
                                <iframe
                                    key={`${project.id}-${runKey}`}
                                    src={demoUrl}
                                    title={`Live demo van ${headerTitle}`}
                                    data-testid="live-demo-iframe"
                                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                                    referrerPolicy="no-referrer"
                                    onLoad={() => setRunState('running')}
                                    className="w-full h-full border-0 bg-white"
                                />
                            </>
                        )}
                    </div>
                </div>
            </div>
        </section>
    )
}
