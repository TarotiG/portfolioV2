'use client'

import { useEffect, useState } from 'react'
import type { PortfolioProject } from '@/types'

type Props = {
    projects: PortfolioProject[]
    onLaunchDemo?: (project: PortfolioProject) => void
}

function formatDate(date: Date | string) {
    return new Date(date).toLocaleDateString('nl-NL', {
        month: 'short',
        year: 'numeric',
    })
}

function hasValidDemo(project: PortfolioProject): boolean {
    const url = project.demoUrl?.trim()
    if (!url) return false
    return url.startsWith('/') || url.startsWith('https://') || url.startsWith('http://')
}

export default function Projects({ projects, onLaunchDemo }: Props) {
    const [selected, setSelected] = useState<PortfolioProject | null>(null)

    useEffect(() => {
        if (!selected) return
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setSelected(null)
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [selected])

    function showDetail(project: PortfolioProject) {
        setSelected(project)
        setTimeout(() => {
            document.getElementById('project-detail')?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            })
        }, 80)
    }

    function exitDetail() {
        setSelected(null)
        document.getElementById('projects')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        })
    }

    return (
        <section
            id="projects"
            className="py-24 bg-white border-y border-slate-200/70 scroll-mt-16"
        >
            <div className="max-w-6xl mx-auto px-6">
                {/* Section header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
                    <div className="max-w-2xl">
                        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-teal-700 mb-3">
                            02 / Portfolio
                        </p>
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-slate-900">
                            Uitgelichte projecten
                        </h2>
                    </div>
                    {projects.length > 0 && !selected && (
                        <p className="font-mono text-xs text-slate-500">
                            {projects.length}{' '}
                            {projects.length === 1 ? 'project' : 'projecten'}
                        </p>
                    )}
                </div>

                {/* Project grid */}
                <div
                    id="list-projecten"
                    className={`grid md:grid-cols-2 gap-6 transition-all duration-300 ${
                        selected ? 'hidden' : ''
                    }`}
                >
                    {projects.length === 0 ? (
                        <div className="md:col-span-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-8 py-14 text-center">
                            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-500 shadow-xs">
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
                                        d="M3 7.5A2.5 2.5 0 015.5 5h4.379a2 2 0 011.414.586l1.121 1.121a2 2 0 001.414.586H18.5A2.5 2.5 0 0121 9.793V16.5A2.5 2.5 0 0118.5 19h-13A2.5 2.5 0 013 16.5v-9z"
                                    />
                                </svg>
                            </div>
                            <h3 className="text-base font-semibold text-slate-900">
                                Projecten worden binnenkort toegevoegd
                            </h3>
                            <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
                                Case studies en interactieve framework-demo&apos;s op het gebied van test-automatisering, GenAI en software engineering verschijnen hier zodra ze gepubliceerd zijn.
                            </p>
                        </div>
                    ) : (
                        projects.map((project) => {
                            const canLaunchDemo = hasValidDemo(project) && !!onLaunchDemo
                            return (
                                <article
                                    key={project.id}
                                    className="group rounded-2xl bg-slate-50/70 border border-slate-200/80 p-7 flex flex-col justify-between transition-all duration-200 hover:bg-white hover:border-slate-300 hover:shadow-[0_14px_30px_-16px_rgba(15,23,42,0.16)]"
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-4 mb-3">
                                            <div>
                                                <span className="font-mono text-xs text-slate-500">
                                                    {formatDate(project.startDate)} –{' '}
                                                    {project.endDate
                                                        ? formatDate(project.endDate)
                                                        : 'Heden'}
                                                </span>
                                                <h3 className="text-xl font-bold tracking-tight text-slate-900 mt-1">
                                                    {project.name}
                                                </h3>
                                            </div>
                                            <div className="flex items-center gap-1.5 shrink-0">
                                                {canLaunchDemo && (
                                                    <span className="font-mono text-[11px] font-medium px-2.5 py-1 rounded-md bg-teal-700/10 text-teal-800">
                                                        Live Demo
                                                    </span>
                                                )}
                                                <span
                                                    className={`font-mono text-[11px] font-medium px-2.5 py-1 rounded-md ${
                                                        project.personalProject
                                                            ? 'bg-slate-200/80 text-slate-800'
                                                            : 'bg-slate-900/8 text-slate-700'
                                                    }`}
                                                >
                                                    {project.personalProject
                                                        ? 'Persoonlijk'
                                                        : 'Zakelijk'}
                                                </span>
                                            </div>
                                        </div>

                                        <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-3">
                                            {project.function}
                                        </p>

                                        <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                                            {project.description}
                                        </p>
                                    </div>

                                    <div className="mt-6 pt-5 border-t border-slate-200/70 flex flex-col gap-4">
                                        {project.technologies.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5">
                                                {project.technologies.map((tech) => (
                                                    <span
                                                        key={tech.id}
                                                        className="font-mono text-[11px] text-slate-600 bg-white border border-slate-200/80 px-2.5 py-0.5 rounded-md"
                                                    >
                                                        {tech.technologyName}
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        <div className="flex flex-wrap items-center gap-3">
                                            {canLaunchDemo && (
                                                <button
                                                    type="button"
                                                    data-testid={`try-demo-${project.id}`}
                                                    onClick={() => onLaunchDemo(project)}
                                                    className="inline-flex items-center gap-2 rounded-lg bg-[#0F2236] hover:bg-[#17324e] px-4 py-2 text-xs font-semibold text-white shadow-xs transition cursor-pointer"
                                                >
                                                    <svg
                                                        className="w-3.5 h-3.5 text-teal-300"
                                                        fill="currentColor"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <path d="M8 5v14l11-7z" />
                                                    </svg>
                                                    Probeer uit
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => showDetail(project)}
                                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-800 hover:text-teal-900 transition-colors cursor-pointer"
                                            >
                                                Bekijk details
                                                <svg
                                                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                                                    />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            )
                        })
                    )}
                </div>

                {/* Project detail view */}
                <div
                    id="project-detail"
                    className={`scroll-mt-24 ${selected ? 'project-detail-enter' : 'hidden'}`}
                >
                    {selected && (
                        <div className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_20px_44px_-22px_rgba(15,23,42,0.18)] overflow-hidden">
                            {/* Header */}
                            <div className="bg-[#0F2236] text-white px-7 py-7 sm:px-9 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <span className="font-mono text-xs uppercase tracking-[0.16em] text-teal-300">
                                        {selected.personalProject
                                            ? 'Persoonlijk project'
                                            : 'Zakelijk project'}
                                    </span>
                                    <h3 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1.5">
                                        {selected.name}
                                    </h3>
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
                                    {hasValidDemo(selected) && onLaunchDemo && (
                                        <button
                                            type="button"
                                            onClick={() => onLaunchDemo(selected)}
                                            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 hover:bg-teal-500 px-4 py-2 text-sm font-semibold text-white transition-colors cursor-pointer"
                                        >
                                            <svg
                                                className="w-4 h-4"
                                                fill="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path d="M8 5v14l11-7z" />
                                            </svg>
                                            Probeer uit
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={exitDetail}
                                        className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 hover:bg-white/15 px-4 py-2 text-sm font-medium text-white transition-colors cursor-pointer"
                                    >
                                        <svg
                                            className="w-4 h-4"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M10 19l-7-7m0 0l7-7m-7 7h18"
                                            />
                                        </svg>
                                        Alle projecten
                                    </button>
                                </div>
                            </div>

                            {/* Body */}
                            <div className="p-7 sm:p-9">
                                <div className="mb-8">
                                    <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-slate-400 mb-3">
                                        Beschrijving
                                    </h4>
                                    <p className="text-slate-700 text-base sm:text-lg leading-relaxed max-w-3xl whitespace-pre-line">
                                        {selected.description}
                                    </p>
                                </div>

                                <dl className="grid sm:grid-cols-2 gap-6 pt-6 border-t border-slate-200/80">
                                    <div>
                                        <dt className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 mb-1.5">
                                            Functie
                                        </dt>
                                        <dd className="text-slate-900 font-semibold">
                                            {selected.function}
                                        </dd>
                                    </div>

                                    <div>
                                        <dt className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 mb-1.5">
                                            Periode
                                        </dt>
                                        <dd className="text-slate-900 font-semibold">
                                            {formatDate(selected.startDate)} –{' '}
                                            {selected.endDate
                                                ? formatDate(selected.endDate)
                                                : 'Heden'}
                                        </dd>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <dt className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 mb-2.5">
                                            Technologieën
                                        </dt>
                                        <dd className="flex flex-wrap gap-2">
                                            {selected.technologies.map((t) => (
                                                <span
                                                    key={t.id}
                                                    className="font-mono text-xs font-medium text-slate-700 bg-slate-100 px-3 py-1 rounded-md"
                                                >
                                                    {t.technologyName}
                                                </span>
                                            ))}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    )
}