'use client'

import { useState } from 'react'
import { deleteProject } from '@/app/admin/actions'
import type { PortfolioProject } from '@/types'

type Props = {
    projects: PortfolioProject[]
    editingId?: string | null
    onEdit: (project: PortfolioProject) => void
}

export default function ProjectList({ projects, editingId, onEdit }: Props) {
    const [deletingId, setDeletingId] = useState<string | null>(null)

    if (projects.length === 0) {
        return (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">
                Nog geen projecten toegevoegd. Gebruik het formulier hierboven om je eerste project (met of zonder live demo) aan te maken.
            </div>
        )
    }

    async function handleDelete(id: string) {
        setDeletingId(id)
        try {
            await deleteProject(id)
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <div className="space-y-3">
            {projects.map((project) => {
                const isEditing = editingId === project.id
                return (
                    <div
                        key={project.id}
                        className={`rounded-2xl bg-white border p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition ${
                            isEditing
                                ? 'border-teal-700 ring-1 ring-teal-700/20'
                                : 'border-slate-200/90'
                        }`}
                    >
                        <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h4 className="font-bold text-slate-900 text-sm">
                                    {project.name}
                                </h4>
                                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                    {project.personalProject ? 'Persoonlijk' : 'Zakelijk'}
                                </span>
                                {project.demoUrl && (
                                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-teal-700/10 text-teal-800 font-medium">
                                        Live Demo: {project.demoUrl}
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                {project.description}
                            </p>
                            {project.technologies.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                    {project.technologies.map((t) => (
                                        <span
                                            key={t.id}
                                            className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-50 border border-slate-200/80 text-slate-600"
                                        >
                                            {t.technologyName}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                type="button"
                                onClick={() => onEdit(project)}
                                className="rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 transition cursor-pointer"
                            >
                                {isEditing ? 'Bezig met bewerken' : 'Bewerken'}
                            </button>
                            <button
                                type="button"
                                disabled={deletingId === project.id}
                                onClick={() => handleDelete(project.id)}
                                className="rounded-lg border border-red-200 bg-white hover:bg-red-50 disabled:opacity-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition cursor-pointer"
                            >
                                {deletingId === project.id ? 'Bezig...' : 'Verwijderen'}
                            </button>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}