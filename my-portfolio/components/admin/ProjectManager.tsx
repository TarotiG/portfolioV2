'use client'

import { useState } from 'react'
import ProjectForm from '@/components/admin/ProjectForm'
import ProjectList from '@/components/admin/ProjectList'
import type { PortfolioProject } from '@/types'

type Props = {
    projects: PortfolioProject[]
}

export default function ProjectManager({ projects }: Props) {
    const [editingProject, setEditingProject] =
        useState<PortfolioProject | null>(null)

    function handleEdit(project: PortfolioProject) {
        setEditingProject(project)
        document
            .getElementById('project-form')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    return (
        <div>
            <ProjectForm
                editingProject={editingProject}
                onCancelEdit={() => setEditingProject(null)}
                onSaved={() => setEditingProject(null)}
            />
            <ProjectList
                projects={projects}
                editingId={editingProject?.id ?? null}
                onEdit={handleEdit}
            />
        </div>
    )
}
