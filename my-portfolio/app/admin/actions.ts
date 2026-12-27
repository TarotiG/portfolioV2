'use server'

import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { normalizeDemoUrl } from '@/lib/portfolio-data'
import { revalidatePath } from 'next/cache'
import type { ProjectFormData, SiteContentData } from '@/types'

async function requireAdminSession() {
    const session = await auth()
    if (!session?.user) {
        throw new Error('Niet geautoriseerd')
    }
}

// ========================
// Site Content actions
// ========================

export async function updateSiteContent(data: SiteContentData) {
    await requireAdminSession()

    const heroDescription = data.heroDescription.trim()
    const contactDescription = data.contactDescription.trim()

    if (!heroDescription || !contactDescription) {
        throw new Error('Vul zowel de Hero- als de Contact-beschrijving in.')
    }

    await prisma.siteContent.upsert({
        where: { id: 'default' },
        update: {
            heroDescription,
            contactDescription,
        },
        create: {
            id: 'default',
            heroDescription,
            contactDescription,
        },
    })

    revalidatePath('/')
    revalidatePath('/admin')
}

// ========================
// Project actions
// ========================

export async function addProject(data: ProjectFormData) {
    await requireAdminSession()

    const demoUrl = normalizeDemoUrl(data.demoUrl)
    const demoTitle = data.demoTitle?.trim() || null
    const demoDescription = data.demoDescription?.trim() || null
    const cleanTechnologies = data.technologies
        .map((t) => t.trim())
        .filter((t) => t.length > 0)

    await prisma.project.create({
        data: {
            name: data.name.trim(),
            description: data.description.trim(),
            function: data.function.trim(),
            startDate: new Date(data.startDate),
            endDate: data.endDate ? new Date(data.endDate) : null,
            personalProject: data.personalProject,
            demoUrl,
            demoTitle,
            demoDescription,
            technologies: {
                create: cleanTechnologies.map((technologyName) => ({
                    technologyName,
                })),
            },
        },
    })

    revalidatePath('/')
    revalidatePath('/admin')
}

export async function updateProject(id: string, data: ProjectFormData) {
    await requireAdminSession()

    const demoUrl = normalizeDemoUrl(data.demoUrl)
    const demoTitle = data.demoTitle?.trim() || null
    const demoDescription = data.demoDescription?.trim() || null
    const cleanTechnologies = data.technologies
        .map((t) => t.trim())
        .filter((t) => t.length > 0)

    await prisma.project.update({
        where: { id },
        data: {
            name: data.name.trim(),
            description: data.description.trim(),
            function: data.function.trim(),
            startDate: new Date(data.startDate),
            endDate: data.endDate ? new Date(data.endDate) : null,
            personalProject: data.personalProject,
            demoUrl,
            demoTitle,
            demoDescription,
            technologies: {
                deleteMany: {},
                create: cleanTechnologies.map((technologyName) => ({
                    technologyName,
                })),
            },
        },
    })

    revalidatePath('/')
    revalidatePath('/admin')
}

export async function deleteProject(id: string) {
    await requireAdminSession()
    await prisma.project.delete({ where: { id } })
    revalidatePath('/')
    revalidatePath('/admin')
}

// ========================
// Certificate actions
// ========================

export async function addCertificate(formData: FormData) {
    await requireAdminSession()

    const file = formData.get('file') as File
    const fileBuffer = Buffer.from(await file.arrayBuffer())

    await prisma.certificate.create({
        data: {
            name: String(formData.get('name') ?? '').trim(),
            description: String(formData.get('description') ?? '').trim(),
            issueDate: new Date(String(formData.get('issueDate') ?? '')),
            fileName: file.name,
            fileType: file.type,
            fileData: fileBuffer,
        },
    })

    revalidatePath('/')
    revalidatePath('/admin')
}

export async function deleteCertificate(id: string) {
    await requireAdminSession()
    await prisma.certificate.delete({ where: { id } })
    revalidatePath('/')
    revalidatePath('/admin')
}