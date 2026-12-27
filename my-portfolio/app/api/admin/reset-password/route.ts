import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import {
    getPasswordResetStatus,
    verifyResetToken,
} from '@/lib/admin-auth'

function getPrismaErrorCode(error: unknown): string | undefined {
    if (typeof error === 'object' && error !== null && 'code' in error) {
        return String((error as { code?: unknown }).code)
    }
    return undefined
}

export async function GET() {
    const status = await getPasswordResetStatus()
    return NextResponse.json(status, { status: 200 })
}

export async function POST(request: Request) {
    if (!process.env.DATABASE_URL) {
        return NextResponse.json(
            { error: 'Databaseverbinding is niet geconfigureerd.' },
            { status: 503 }
        )
    }

    const status = await getPasswordResetStatus()

    if (status.schemaNeedsSync) {
        return NextResponse.json(
            {
                error: 'De AdminCredential-tabel bestaat nog niet. Voer eerst `npx prisma db push` uit.',
            },
            { status: 503 }
        )
    }

    if (!status.tokenConfigured) {
        return NextResponse.json(
            {
                error: 'Eenmalige wachtwoordreset is uitgeschakeld. Voeg eerst PASSWORD_RESET_TOKEN toe in Vercel Environment Variables.',
            },
            { status: 503 }
        )
    }

    if (status.resetUsed) {
        return NextResponse.json(
            {
                error: 'De eenmalige wachtwoordreset is al gebruikt en is nu permanent uitgeschakeld.',
            },
            { status: 403 }
        )
    }

    let body: Record<string, unknown>
    try {
        body = await request.json()
    } catch {
        return NextResponse.json(
            { error: 'Ongeldige JSON-aanvraag.' },
            { status: 400 }
        )
    }

    const email =
        typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const resetToken =
        typeof body.resetToken === 'string' ? body.resetToken : ''
    const newPassword =
        typeof body.newPassword === 'string' ? body.newPassword : ''
    const confirmPassword =
        typeof body.confirmPassword === 'string' ? body.confirmPassword : ''

    const expectedEmail = process.env.AUTH_EMAIL?.trim().toLowerCase()
    const emailMatches = Boolean(expectedEmail && email === expectedEmail)
    const tokenMatches = verifyResetToken(resetToken)

    if (!emailMatches || !tokenMatches) {
        return NextResponse.json(
            { error: 'Ongeldig e-mailadres of eenmalige reset-token.' },
            { status: 401 }
        )
    }

    if (newPassword.length < 8) {
        return NextResponse.json(
            { error: 'Nieuw wachtwoord moet minimaal 8 tekens bevatten.' },
            { status: 400 }
        )
    }

    if (newPassword !== confirmPassword) {
        return NextResponse.json(
            { error: 'Wachtwoorden komen niet overeen.' },
            { status: 400 }
        )
    }

    const passwordHash = await bcrypt.hash(newPassword, 12)

    try {
        await prisma.$transaction(async (tx) => {
            const existing = await tx.adminCredential.findUnique({
                where: { id: 'default' },
                select: { resetUsed: true },
            })

            if (existing?.resetUsed) {
                throw new Error('RESET_ALREADY_USED')
            }

            if (existing) {
                const updated = await tx.adminCredential.updateMany({
                    where: { id: 'default', resetUsed: false },
                    data: { passwordHash, resetUsed: true },
                })
                if (updated.count !== 1) {
                    throw new Error('RESET_ALREADY_USED')
                }
            } else {
                await tx.adminCredential.create({
                    data: {
                        id: 'default',
                        passwordHash,
                        resetUsed: true,
                    },
                })
            }
        })
    } catch (error) {
        if (
            (error instanceof Error && error.message === 'RESET_ALREADY_USED') ||
            getPrismaErrorCode(error) === 'P2002'
        ) {
            return NextResponse.json(
                {
                    error: 'De eenmalige wachtwoordreset is al gebruikt en kan niet opnieuw worden uitgevoerd.',
                },
                { status: 403 }
            )
        }
        throw error
    }

    return NextResponse.json(
        {
            success: true,
            message:
                'Je wachtwoord is eenmalig gewijzigd. Deze reset-optie is nu definitief vergrendeld.',
        },
        { status: 200 }
    )
}
