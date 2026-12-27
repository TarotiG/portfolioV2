import crypto from 'crypto'
import { prisma } from '@/lib/prisma'

const LEGACY_PASSWORD_HASH =
    '$2b$10$NPeYqfEyihQg0P470khAPeYzAWxh0UlhSnKTPZ/dD.JejAiZFBIzq'

function getPrismaErrorCode(error: unknown): string | undefined {
    if (typeof error === 'object' && error !== null && 'code' in error) {
        return String((error as { code?: unknown }).code)
    }
    return undefined
}

export async function getActiveAdminPasswordHash(): Promise<string> {
    if (process.env.DATABASE_URL) {
        try {
            const cred = await prisma.adminCredential.findUnique({
                where: { id: 'default' },
                select: { passwordHash: true },
            })
            if (cred?.passwordHash) {
                return cred.passwordHash
            }
        } catch (error) {
            // Fall back safely if AdminCredential table has not been pushed yet
            if (getPrismaErrorCode(error) !== 'P2021') {
                throw error
            }
        }
    }

    return process.env.AUTH_PASSWORD_HASH?.trim() || LEGACY_PASSWORD_HASH
}

export type PasswordResetStatus = {
    available: boolean
    tokenConfigured: boolean
    resetUsed: boolean
    schemaNeedsSync: boolean
}

export async function getPasswordResetStatus(): Promise<PasswordResetStatus> {
    const tokenConfigured = Boolean(process.env.PASSWORD_RESET_TOKEN?.trim())
    let resetUsed = false
    let schemaNeedsSync = false

    if (process.env.DATABASE_URL) {
        try {
            const cred = await prisma.adminCredential.findUnique({
                where: { id: 'default' },
                select: { resetUsed: true },
            })
            resetUsed = Boolean(cred?.resetUsed)
        } catch (error) {
            if (getPrismaErrorCode(error) === 'P2021') {
                schemaNeedsSync = true
            } else {
                throw error
            }
        }
    }

    return {
        available: tokenConfigured && !resetUsed && !schemaNeedsSync,
        tokenConfigured,
        resetUsed,
        schemaNeedsSync,
    }
}

export function verifyResetToken(submittedToken: string): boolean {
    const expected = process.env.PASSWORD_RESET_TOKEN?.trim()
    const provided = submittedToken.trim()
    if (!expected || !provided) return false

    const expectedDigest = crypto.createHash('sha256').update(expected).digest()
    const providedDigest = crypto.createHash('sha256').update(provided).digest()
    return crypto.timingSafeEqual(expectedDigest, providedDigest)
}
