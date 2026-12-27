'use client'

import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react'
import Navbar from '@/components/sections/Navbar'
import Hero from '@/components/sections/Hero'
import AboutMe from '@/components/sections/AboutMe'
import Projects from '@/components/sections/Projects'
import Certificates from '@/components/sections/Certificates'
import Contact from '@/components/sections/Contact'
import Footer from '@/components/sections/Footer'
import LiveDemoPanel from '@/components/sections/LiveDemoPanel'
import type {
    PortfolioCertificate,
    PortfolioProject,
    SiteContentData,
} from '@/types'

type Props = {
    projects: PortfolioProject[]
    certificates: PortfolioCertificate[]
    siteContent: SiteContentData
}

const DEMO_URL_EVENT = 'portfolio-demo-url-change'

function subscribeDemoParam(callback: () => void) {
    window.addEventListener('popstate', callback)
    window.addEventListener(DEMO_URL_EVENT, callback)
    return () => {
        window.removeEventListener('popstate', callback)
        window.removeEventListener(DEMO_URL_EVENT, callback)
    }
}

function getClientDemoParam(): string | null {
    return new URLSearchParams(window.location.search).get('demo')
}

function getServerDemoParam(): string | null {
    return null
}

function hasValidDemoUrl(project: PortfolioProject) {
    const url = project.demoUrl?.trim()
    if (!url) return false
    return url.startsWith('/') || url.startsWith('https://') || url.startsWith('http://')
}

export default function PortfolioWorkspace({
    projects,
    certificates,
    siteContent,
}: Props) {
    const activeDemoId = useSyncExternalStore(
        subscribeDemoParam,
        getClientDemoParam,
        getServerDemoParam
    )

    const demoProjects = useMemo(
        () => projects.filter(hasValidDemoUrl),
        [projects]
    )

    const activeDemo = useMemo(
        () => (activeDemoId ? demoProjects.find((p) => p.id === activeDemoId) ?? null : null),
        [activeDemoId, demoProjects]
    )

    const syncUrlParam = useCallback((projectId: string | null) => {
        if (typeof window === 'undefined') return
        const url = new URL(window.location.href)
        if (projectId) {
            url.searchParams.set('demo', projectId)
        } else {
            url.searchParams.delete('demo')
        }
        window.history.replaceState({}, '', url.pathname + url.search + url.hash)
        window.dispatchEvent(new Event(DEMO_URL_EVENT))
    }, [])

    const launchDemo = useCallback(
        (project: PortfolioProject) => {
            if (!hasValidDemoUrl(project)) return
            syncUrlParam(project.id)
        },
        [syncUrlParam]
    )

    const exitDemo = useCallback(
        (scrollToSectionId?: string) => {
            syncUrlParam(null)
            if (scrollToSectionId) {
                window.setTimeout(() => {
                    document
                        .getElementById(scrollToSectionId)
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }, 60)
            }
        },
        [syncUrlParam]
    )

    // Escape key shortcut to exit demo mode cleanly
    useEffect(() => {
        if (!activeDemo) return
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                exitDemo()
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [activeDemo, exitDemo])

    // DEMO MODE: 20% Left Sidebar + 80% Live Demo (desktop) / Fullscreen + compact top bar (mobile)
    if (activeDemo) {
        return (
            <div
                data-testid="demo-workspace-split"
                className="h-screen w-full overflow-hidden flex flex-col lg:flex-row bg-slate-50"
            >
                {/* Mobile / Tablet compact top bar (< lg) */}
                <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-3 shrink-0">
                    <button
                        type="button"
                        onClick={() => exitDemo('projects')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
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
                                d="M10 19l-7-7m0 0l7-7m-7 7h18"
                            />
                        </svg>
                        <span>Portfolio</span>
                    </button>

                    {demoProjects.length > 1 && (
                        <select
                            aria-label="Kies live demo"
                            value={activeDemo.id}
                            onChange={(e) => {
                                const next = demoProjects.find(
                                    (p) => p.id === e.target.value
                                )
                                if (next) launchDemo(next)
                            }}
                            className="text-xs font-medium rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-800 max-w-[200px]"
                        >
                            {demoProjects.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.demoTitle || p.name}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                {/* Desktop 20% Left Sidebar (lg+) */}
                <aside
                    aria-label="Portfolio zijbalk"
                    data-testid="demo-left-sidebar"
                    className="hidden lg:flex lg:w-[20%] lg:min-w-[250px] lg:max-w-[320px] shrink-0 h-full bg-white border-r border-slate-200 flex-col justify-between"
                >
                    <div className="flex flex-col min-h-0 flex-1">
                        {/* Branding & Exit CTA */}
                        <div className="p-5 border-b border-slate-200/80 space-y-4">
                            <div className="flex items-center gap-3">
                                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F2236] font-mono text-xs font-semibold text-white">
                                    TG
                                </span>
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-slate-900 truncate leading-tight">
                                        Tyron Gysbertha
                                    </p>
                                    <p className="text-[11px] text-slate-500 truncate">
                                        Portfolio · Demo modus
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                data-testid="exit-demo-sidebar-btn"
                                onClick={() => exitDemo('projects')}
                                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition cursor-pointer"
                            >
                                <svg
                                    className="w-4 h-4 shrink-0"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M10 19l-7-7m0 0l7-7m-7 7h18"
                                    />
                                </svg>
                                <span>Terug naar portfolio</span>
                            </button>
                        </div>

                        {/* Demo Project Switcher + Portfolio Section Jumps */}
                        <div className="p-5 flex-1 overflow-y-auto space-y-6">
                            <div>
                                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 mb-2.5">
                                    Live Demo&apos;s ({demoProjects.length})
                                </p>
                                <div className="space-y-1.5">
                                    {demoProjects.map((project) => {
                                        const isActive = project.id === activeDemo.id
                                        return (
                                            <button
                                                key={project.id}
                                                type="button"
                                                onClick={() => launchDemo(project)}
                                                className={`w-full text-left rounded-xl px-3 py-2.5 border transition cursor-pointer ${
                                                    isActive
                                                        ? 'bg-teal-700/[0.07] border-teal-700/30 text-slate-900'
                                                        : 'bg-transparent border-transparent hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-xs font-semibold truncate">
                                                        {project.demoTitle || project.name}
                                                    </span>
                                                    {isActive && (
                                                        <span className="h-2 w-2 rounded-full bg-teal-700 shrink-0" />
                                                    )}
                                                </div>
                                                {project.technologies.length > 0 && (
                                                    <p className="font-mono text-[11px] text-slate-500 truncate mt-0.5">
                                                        {project.technologies
                                                            .slice(0, 2)
                                                            .map((t) => t.technologyName)
                                                            .join(' · ')}
                                                    </p>
                                                )}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            <div className="pt-5 border-t border-slate-200/80">
                                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 mb-2">
                                    Portfolio secties
                                </p>
                                <div className="space-y-1 text-xs">
                                    {[
                                        { id: 'about', label: '01 · Expertise & Flipcards' },
                                        { id: 'projects', label: '02 · Alle projecten' },
                                        { id: 'certificates', label: '03 · Certificaten' },
                                        { id: 'contact', label: '04 · Contact' },
                                    ].map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => exitDemo(item.id)}
                                            className="w-full text-left px-2.5 py-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 transition cursor-pointer"
                                        >
                                            {item.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer shortcut hint */}
                    <div className="px-5 py-3.5 border-t border-slate-200/80 bg-slate-50/70 flex items-center justify-between text-xs text-slate-500">
                        <span>Verlaat demo</span>
                        <kbd className="font-mono text-[11px] px-2 py-0.5 rounded border border-slate-300 bg-white text-slate-700">
                            Esc
                        </kbd>
                    </div>
                </aside>

                {/* Right 80% Live Demo Focus Panel */}
                <LiveDemoPanel
                    key={activeDemo.id}
                    project={activeDemo}
                    onExit={() => exitDemo('projects')}
                />
            </div>
        )
    }

    // NORMAL PORTFOLIO VIEW (100% width)
    return (
        <>
            <Navbar />
            <main>
                <Hero description={siteContent.heroDescription} />
                <AboutMe />
                <Projects projects={projects} onLaunchDemo={launchDemo} />
                <Certificates certificates={certificates} />
                <Contact description={siteContent.contactDescription} />
            </main>
            <Footer />
        </>
    )
}
