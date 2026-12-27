'use client'

import { useEffect, useState } from 'react'
import { addProject, updateProject } from '@/app/admin/actions'
import type { PortfolioProject, ProjectFormData } from '@/types'

type Props = {
    editingProject?: PortfolioProject | null
    onCancelEdit?: () => void
    onSaved?: () => void
}

function toDateInputValue(value: Date | string | null | undefined): string {
    if (!value) return ''
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ''
    return date.toISOString().slice(0, 10)
}

export default function ProjectForm({
    editingProject = null,
    onCancelEdit,
    onSaved,
}: Props) {
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [roleFunction, setRoleFunction] = useState('')
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [personalProject, setPersonalProject] = useState(false)
    const [technologies, setTechnologies] = useState<string[]>([''])
    const [demoUrl, setDemoUrl] = useState('')
    const [demoTitle, setDemoTitle] = useState('')
    const [demoDescription, setDemoDescription] = useState('')

    const [loading, setLoading] = useState(false)
    const [feedback, setFeedback] = useState<{
        type: 'success' | 'error'
        text: string
    } | null>(null)

    useEffect(() => {
        if (editingProject) {
            setName(editingProject.name)
            setDescription(editingProject.description)
            setRoleFunction(editingProject.function)
            setStartDate(toDateInputValue(editingProject.startDate))
            setEndDate(toDateInputValue(editingProject.endDate))
            setPersonalProject(editingProject.personalProject)
            setTechnologies(
                editingProject.technologies.length > 0
                    ? editingProject.technologies.map((t) => t.technologyName)
                    : ['']
            )
            setDemoUrl(editingProject.demoUrl ?? '')
            setDemoTitle(editingProject.demoTitle ?? '')
            setDemoDescription(editingProject.demoDescription ?? '')
            setFeedback(null)
        } else {
            resetForm()
        }
    }, [editingProject])

    function resetForm() {
        setName('')
        setDescription('')
        setRoleFunction('')
        setStartDate('')
        setEndDate('')
        setPersonalProject(false)
        setTechnologies([''])
        setDemoUrl('')
        setDemoTitle('')
        setDemoDescription('')
    }

    function addTechnologyField() {
        setTechnologies((prev) => [...prev, ''])
    }

    function updateTechnology(index: number, value: string) {
        setTechnologies((prev) => prev.map((item, i) => (i === index ? value : item)))
    }

    function removeTechnology(index: number) {
        setTechnologies((prev) => prev.filter((_, i) => i !== index))
    }

    function fillBuiltInEcommerceDemo() {
        setDemoUrl('/demo/ecommerce')
        if (!demoTitle.trim()) {
            setDemoTitle('QualityShop — UI, REST CRUD & Contract Demo')
        }
        if (!demoDescription.trim()) {
            setDemoDescription(
                'Interactieve e-commerce mini web-app met een 4-staps UI-flow (product toevoegen → checkout → betaling → account aanmaken) en een live REST CRUD & OpenAPI Contract Testing workbench.'
            )
        }
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setLoading(true)
        setFeedback(null)

        const payload: ProjectFormData = {
            name,
            description,
            function: roleFunction,
            startDate,
            endDate: endDate || undefined,
            personalProject,
            technologies: technologies.filter((t) => t.trim() !== ''),
            demoUrl: demoUrl.trim() || undefined,
            demoTitle: demoTitle.trim() || undefined,
            demoDescription: demoDescription.trim() || undefined,
        }

        try {
            if (editingProject) {
                await updateProject(editingProject.id, payload)
                setFeedback({
                    type: 'success',
                    text: 'Project succesvol bijgewerkt!',
                })
                onSaved?.()
            } else {
                await addProject(payload)
                resetForm()
                setFeedback({
                    type: 'success',
                    text: 'Project succesvol toegevoegd!',
                })
                onSaved?.()
            }
        } catch (err) {
            setFeedback({
                type: 'error',
                text:
                    err instanceof Error
                        ? err.message
                        : 'Opslaan mislukt. Controleer alle velden.',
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
            id="project-form"
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-5 mb-6 scroll-mt-24"
        >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                    <h3 className="text-base font-bold text-slate-900">
                        {editingProject
                            ? `Project bewerken: ${editingProject.name}`
                            : 'Nieuw project toevoegen'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Voeg projectdetails en optioneel een interactieve Live Demo toe.
                    </p>
                </div>
                {editingProject && onCancelEdit && (
                    <button
                        type="button"
                        onClick={onCancelEdit}
                        className="rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition cursor-pointer"
                    >
                        Annuleren
                    </button>
                )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="project-name" className={labelClass}>
                        Naam
                    </label>
                    <input
                        id="project-name"
                        name="name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label htmlFor="project-function" className={labelClass}>
                        Functie / Rol
                    </label>
                    <input
                        id="project-function"
                        name="function"
                        required
                        value={roleFunction}
                        onChange={(e) => setRoleFunction(e.target.value)}
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label htmlFor="project-description" className={labelClass}>
                    Beschrijving
                </label>
                <textarea
                    id="project-description"
                    name="description"
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className={inputClass}
                />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="project-start" className={labelClass}>
                        Startdatum
                    </label>
                    <input
                        id="project-start"
                        name="startDate"
                        type="date"
                        required
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label htmlFor="project-end" className={labelClass}>
                        Einddatum (optioneel)
                    </label>
                    <input
                        id="project-end"
                        name="endDate"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className={inputClass}
                    />
                </div>
            </div>

            {/* Technologieën */}
            <div>
                <label className={labelClass}>Technologieën</label>
                <div className="space-y-2">
                    {technologies.map((tech, index) => (
                        <div key={index} className="flex gap-2">
                            <input
                                value={tech}
                                onChange={(e) => updateTechnology(index, e.target.value)}
                                placeholder="bijv. Playwright, LangGraph, Bruno"
                                className={inputClass}
                            />
                            {technologies.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeTechnology(index)}
                                    aria-label="Verwijder technologie"
                                    className="rounded-xl border border-slate-200 hover:border-red-200 hover:bg-red-50 px-3 text-xs font-semibold text-slate-500 hover:text-red-600 transition cursor-pointer"
                                >
                                    ✕
                                </button>
                            )}
                        </div>
                    ))}
                </div>
                <button
                    type="button"
                    onClick={addTechnologyField}
                    className="mt-2.5 text-xs font-semibold text-teal-700 hover:text-teal-900 transition cursor-pointer"
                >
                    + Technologie toevoegen
                </button>
            </div>

            {/* Live Demo configuratie */}
            <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                            Live Demo (optioneel)
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Vul een URL in om een &ldquo;Probeer uit&rdquo;-knop en de 20/80 Live Demo-weergave te activeren.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={fillBuiltInEcommerceDemo}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700/25 bg-teal-700/10 hover:bg-teal-700/15 px-3 py-1.5 text-xs font-semibold text-teal-900 transition cursor-pointer"
                    >
                        ⚡ Gebruik E-Commerce Demo (/demo/ecommerce)
                    </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="project-demo-url" className={labelClass}>
                            Demo URL (relatief pad of https://)
                        </label>
                        <input
                            id="project-demo-url"
                            name="demoUrl"
                            placeholder="/demo/ecommerce of https://..."
                            value={demoUrl}
                            onChange={(e) => setDemoUrl(e.target.value)}
                            className={`${inputClass} font-mono text-xs`}
                        />
                    </div>
                    <div>
                        <label htmlFor="project-demo-title" className={labelClass}>
                            Framework-titel in Demo Header (optioneel)
                        </label>
                        <input
                            id="project-demo-title"
                            name="demoTitle"
                            placeholder="Valt terug op projectnaam"
                            value={demoTitle}
                            onChange={(e) => setDemoTitle(e.target.value)}
                            className={inputClass}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="project-demo-description" className={labelClass}>
                        Uitleg in Demo Header — hoe &amp; wat doet dit framework? (optioneel)
                    </label>
                    <textarea
                        id="project-demo-description"
                        name="demoDescription"
                        rows={2}
                        placeholder="Leg kort uit wat bezoekers kunnen testen zodra ze op Start klikken..."
                        value={demoDescription}
                        onChange={(e) => setDemoDescription(e.target.value)}
                        className={inputClass}
                    />
                </div>
            </div>

            {/* Persoonlijk project */}
            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
                <input
                    name="personalProject"
                    type="checkbox"
                    checked={personalProject}
                    onChange={(e) => setPersonalProject(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-teal-700"
                />
                <span>Persoonlijk project</span>
            </label>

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

            <div className="flex justify-end gap-3 pt-1">
                {editingProject && onCancelEdit && (
                    <button
                        type="button"
                        onClick={onCancelEdit}
                        className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-700 transition cursor-pointer"
                    >
                        Annuleren
                    </button>
                )}
                <button
                    type="submit"
                    disabled={loading}
                    className="rounded-xl bg-[#0F2236] hover:bg-[#17324e] disabled:opacity-50 px-6 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
                >
                    {loading
                        ? 'Opslaan...'
                        : editingProject
                        ? 'Wijzigingen opslaan'
                        : 'Project toevoegen'}
                </button>
            </div>
        </form>
    )
}