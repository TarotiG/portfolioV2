import { prisma } from '@/lib/prisma'
import { DEFAULT_SITE_CONTENT, normalizeDemoUrl } from '@/lib/site-defaults'
import type { PortfolioCertificate, PortfolioProject, SiteContentData } from '@/types'

export { DEFAULT_SITE_CONTENT, normalizeDemoUrl }

function getPrismaErrorCode(error: unknown): string | undefined {
    if (typeof error === 'object' && error !== null && 'code' in error) {
        return String((error as { code?: unknown }).code)
    }
    return undefined
}

export type PortfolioDataResult = {
    projects: PortfolioProject[]
    certificates: PortfolioCertificate[]
    siteContent: SiteContentData
    schemaNeedsSync: boolean
}

export async function getPortfolioData(): Promise<PortfolioDataResult> {
    if (!process.env.DATABASE_URL) {
        return {
            projects: [],
            certificates: [],
            siteContent: DEFAULT_SITE_CONTENT,
            schemaNeedsSync: false,
        }
    }

    let schemaNeedsSync = false

    const projectsPromise: Promise<PortfolioProject[]> = prisma.project
        .findMany({
            include: { technologies: true },
            orderBy: { createdAt: 'desc' },
        })
        .catch(async (error: unknown) => {
            // P2022 = column does not exist yet (before `prisma db push` is executed)
            if (getPrismaErrorCode(error) === 'P2022') {
                schemaNeedsSync = true
                const legacy = await prisma.project.findMany({
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        function: true,
                        startDate: true,
                        endDate: true,
                        personalProject: true,
                        createdAt: true,
                        technologies: {
                            select: { id: true, technologyName: true },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                })
                return legacy.map((p) => ({
                    ...p,
                    demoUrl: null,
                    demoTitle: null,
                    demoDescription: null,
                }))
            }
            throw error
        })

    const certificatesPromise = prisma.certificate.findMany({
        orderBy: { issueDate: 'desc' },
    })

    const siteContentPromise: Promise<SiteContentData> = prisma.siteContent
        .findUnique({ where: { id: 'default' } })
        .then((row) =>
            row
                ? {
                      heroDescription: row.heroDescription,
                      contactDescription: row.contactDescription,
                  }
                : DEFAULT_SITE_CONTENT
        )
        .catch((error: unknown) => {
            // P2021 = table does not exist yet (before `prisma db push` is executed)
            if (getPrismaErrorCode(error) === 'P2021') {
                schemaNeedsSync = true
                return DEFAULT_SITE_CONTENT
            }
            throw error
        })

    const [projects, certificates, siteContent] = await Promise.all([
        projectsPromise,
        certificatesPromise,
        siteContentPromise,
    ])

    return { projects, certificates, siteContent, schemaNeedsSync }
}
