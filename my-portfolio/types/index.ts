import type { Certificate, Project, Technology } from '@prisma/client'

export type ProjectWithTechnologies = Project & {
    technologies: Technology[]
}

export type PortfolioProject = {
    id: string
    name: string
    description: string
    function: string
    startDate: Date | string
    endDate: Date | string | null
    personalProject: boolean
    demoUrl: string | null
    demoTitle: string | null
    demoDescription: string | null
    technologies: Pick<Technology, 'id' | 'technologyName'>[]
    createdAt: Date | string
}

export type PortfolioCertificate = Certificate

export type SiteContentData = {
    heroDescription: string
    contactDescription: string
}

// Formulier data voor een nieuw of te bewerken project
export type ProjectFormData = {
    name: string
    description: string
    function: string
    startDate: string
    endDate?: string
    personalProject: boolean
    technologies: string[]
    demoUrl?: string
    demoTitle?: string
    demoDescription?: string
}

// Formulier data voor een nieuw certificaat
export type CertificateFormData = {
    name: string
    description: string
    issueDate: string
    file: File
}