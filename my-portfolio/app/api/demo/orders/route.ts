import { NextResponse } from 'next/server'
import {
    generateDemoId,
    getDemoStore,
    roundCurrency,
    type DemoOrderItem,
} from '@/lib/demo-store'

const ALLOWED_METHODS = new Set(['ideal', 'creditcard', 'paypal'])

export async function GET() {
    const store = getDemoStore()
    return NextResponse.json(
        { items: store.orders, total: store.orders.length },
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

    const rawItems = Array.isArray(body.items) ? body.items : []
    const customer = (body.customer ?? {}) as Record<string, unknown>
    const paymentMethod = String(body.paymentMethod ?? '')

    if (rawItems.length === 0) {
        return NextResponse.json(
            { error: 'Winkelwagen mag niet leeg zijn.' },
            { status: 400 }
        )
    }

    const fullName = typeof customer.fullName === 'string' ? customer.fullName.trim() : ''
    const email = typeof customer.email === 'string' ? customer.email.trim() : ''
    const street = typeof customer.street === 'string' ? customer.street.trim() : ''
    const postalCode =
        typeof customer.postalCode === 'string' ? customer.postalCode.trim() : ''
    const city = typeof customer.city === 'string' ? customer.city.trim() : ''

    if (!fullName || !email || !street || !postalCode || !city) {
        return NextResponse.json(
            { error: 'Vul alle verzendgegevens volledig in.' },
            { status: 400 }
        )
    }

    if (!ALLOWED_METHODS.has(paymentMethod)) {
        return NextResponse.json(
            { error: 'Ongeldige betaalmethode. Kies ideal, creditcard of paypal.' },
            { status: 400 }
        )
    }

    const store = getDemoStore()
    const resolvedItems: DemoOrderItem[] = []

    for (const raw of rawItems) {
        const entry = raw as Record<string, unknown>
        const productId = String(entry.productId ?? '')
        const quantity = Number(entry.quantity ?? 0)
        const product = store.products.find((p) => p.id === productId)

        if (!product || !Number.isInteger(quantity) || quantity < 1) {
            return NextResponse.json(
                { error: `Ongeldig product of aantal voor ${productId || 'onbekend'}.` },
                { status: 400 }
            )
        }

        resolvedItems.push({
            productId: product.id,
            name: product.name,
            quantity,
            unitPrice: product.price,
        })
    }

    const subtotal = roundCurrency(
        resolvedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
    )
    const vat = roundCurrency(subtotal * 0.21)
    const total = roundCurrency(subtotal + vat)

    const order = {
        id: generateDemoId('ORD').toUpperCase(),
        items: resolvedItems,
        customer: { fullName, email, street, postalCode, city },
        paymentMethod: paymentMethod as 'ideal' | 'creditcard' | 'paypal',
        paymentStatus: 'paid' as const,
        subtotal,
        vat,
        total,
        createdAt: new Date().toISOString(),
    }

    store.orders.unshift(order)
    return NextResponse.json({ order }, { status: 201 })
}
