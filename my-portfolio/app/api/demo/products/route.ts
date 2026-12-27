import { NextResponse } from 'next/server'
import { generateDemoId, getDemoStore, roundCurrency } from '@/lib/demo-store'

export async function GET() {
    const store = getDemoStore()
    return NextResponse.json(
        {
            items: store.products,
            total: store.products.length,
        },
        { status: 200 }
    )
}

export async function POST(request: Request) {
    let body: Record<string, unknown>
    try {
        body = await request.json()
    } catch {
        return NextResponse.json(
            { error: 'Ongeldige JSON payload', fields: {} },
            { status: 400 }
        )
    }

    const fields: Record<string, string> = {}
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const description =
        typeof body.description === 'string' ? body.description.trim() : ''
    const category =
        typeof body.category === 'string' && body.category.trim()
            ? body.category.trim()
            : 'General'
    const sku =
        typeof body.sku === 'string' && body.sku.trim()
            ? body.sku.trim().toUpperCase()
            : `QA-${Math.floor(100 + Math.random() * 900)}`
    const price = Number(body.price)
    const stock = body.stock === undefined ? 10 : Number(body.stock)

    if (!name || name.length < 2) {
        fields.name = 'Naam is verplicht (minimaal 2 tekens).'
    }
    if (!Number.isFinite(price) || price <= 0) {
        fields.price = 'Prijs moet een positief getal zijn.'
    }
    if (!Number.isInteger(stock) || stock < 0) {
        fields.stock = 'Voorraad moet een geheel getal van 0 of hoger zijn.'
    }

    if (Object.keys(fields).length > 0) {
        return NextResponse.json(
            { error: 'Validatiefout bij het aanmaken van het product.', fields },
            { status: 400 }
        )
    }

    const now = new Date().toISOString()
    const item = {
        id: generateDemoId('prod'),
        sku,
        name,
        description: description || `Demo product in categorie ${category}.`,
        category,
        price: roundCurrency(price),
        stock,
        createdAt: now,
        updatedAt: now,
    }

    const store = getDemoStore()
    store.products.unshift(item)

    return NextResponse.json({ item }, { status: 201 })
}
