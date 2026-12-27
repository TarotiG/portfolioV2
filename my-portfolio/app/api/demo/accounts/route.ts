import { NextResponse } from 'next/server'
import { generateDemoId, getDemoStore } from '@/lib/demo-store'

export async function GET() {
    const store = getDemoStore()
    return NextResponse.json(
        { items: store.accounts, total: store.accounts.length },
        { status: 200 }
    )
}

export async function POST(request: Request) {
    let body: Record<string, unknown>
    try {
        body = await request.json()
    } catch {
        return NextResponse.json({ error: 'Ongeldige JSON payload' }, { status: 400 })
    }

    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''
    const linkedOrderId =
        typeof body.linkedOrderId === 'string' && body.linkedOrderId.trim()
            ? body.linkedOrderId.trim()
            : null

    if (!fullName || fullName.length < 2) {
        return NextResponse.json(
            { error: 'Volledige naam is verplicht.' },
            { status: 400 }
        )
    }

    if (!email || !email.includes('@')) {
        return NextResponse.json(
            { error: 'Vul een geldig e-mailadres in.' },
            { status: 400 }
        )
    }

    if (password.length < 6) {
        return NextResponse.json(
            { error: 'Wachtwoord moet minimaal 6 tekens bevatten.' },
            { status: 400 }
        )
    }

    const store = getDemoStore()
    const account = {
        id: generateDemoId('ACC').toUpperCase(),
        fullName,
        email,
        linkedOrderId,
        createdAt: new Date().toISOString(),
    }

    store.accounts.unshift(account)
    return NextResponse.json({ account }, { status: 201 })
}
