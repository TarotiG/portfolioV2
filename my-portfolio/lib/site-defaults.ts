import type { SiteContentData } from '@/types'

export const DEFAULT_SITE_CONTENT: SiteContentData = {
    heroDescription:
        'Ik help teams schaalbare, kwalitatieve software te leveren — door Test Automation Strategy en een Test-Driven SDLC te combineren met GenAI & Agentic Test Frameworks, API & Contract Testing en moderne CI/CD-pipelines.',
    contactDescription:
        'Op zoek naar versterking voor Test Automation Strategy, Agentic Testing met GenAI, API/Contract Testing of CI/CD? Stuur me gerust een bericht.',
}

export function isValidDemoUrl(url: string | null | undefined): boolean {
    if (!url) return false
    const trimmed = url.trim()
    if (!trimmed) return false
    if (trimmed.startsWith('/')) return !trimmed.startsWith('//')
    try {
        const parsed = new URL(trimmed)
        return parsed.protocol === 'https:' || parsed.protocol === 'http:'
    } catch {
        return false
    }
}

export function normalizeDemoUrl(url: string | null | undefined): string | null {
    if (!url) return null
    const trimmed = url.trim()
    if (!trimmed) return null
    if (!isValidDemoUrl(trimmed)) {
        throw new Error('Demo URL moet beginnen met "/" of "https://"')
    }
    return trimmed
}
