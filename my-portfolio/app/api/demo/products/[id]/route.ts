import { NextResponse } from 'next/server'
import { getDemoStore, roundCurrency } from '@/lib/demo-store'

type RouteContext = {
    params: Promise<{ id: string }>
}

export async function GET(_request: Request, context: RouteContext) {
    const { id } = await context.params
    const store = getDemoStore()
    const item = store.products.find((p) => p.id === id)

    if (!item) {
        return NextResponse.json({ error: 'Product niet gevonden' }, { status: 404 })
    }

    return NextResponse.json({ item }, { status: 200 })
}

async function updateProduct(request: Request, context: RouteContext) {
    const { id } = await context.params
    const store = getDemoStore()
    const index = store.products.findIndex((p) => p.id === id)

    if (index === -1) {
        return NextResponse.json({ error: 'Product niet gevonden' }, { status: 404 })
    }

    let body: Record<string, unknown>
    try {
        body = await request.json()
    } catch {
        return NextResponse.json(
            { error: 'Ongeldige JSON payload', fields: {} },
            { status: 400 }
        )
    }

    const existing = store.products[index]
    const fields: Record<string, string> = {}

    const nextName =
        body.name !== undefined
            ? typeof body.name === 'string'
                ? body.name.trim()
                : ''
            : existing.name
    const nextDescription =
        body.description !== undefined
            ? typeof body.description === 'string'
                ? body.description.trim()
                : ''
            : existing.description
    const nextCategory =
        body.category !== undefined
            ? typeof body.category === 'string'
                ? body.category.trim()
                : ''
            : existing.category
    const nextSku =
        body.sku !== undefined
            ? typeof body.sku === 'string'
                ? body.sku.trim().toUpperCase()
                : ''
            : existing.sku
    const nextPrice =
        body.price !== undefined ? Number(body.price) : existing.price
    const nextStock =
        body.stock !== undefined ? Number(body.stock) : existing.stock

    if (!nextName || nextName.length < 2) {
        fields.name = 'Naam moet minimaal 2 tekens bevatten.'
    }
    if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
        fields.price = 'Prijs moet een positief getal zijn.'
    }
    if (!Number.isInteger(nextStock) || nextStock < 0) {
        fields.stock = 'Voorraad moet een geheel getal van 0 of hoger zijn.'
    }

    if (Object.keys(fields).length > 0) {
        return NextResponse.json(
            { error: 'Validatiefout bij het bijwerken van het product.', fields },
            { status: 400 }
        )
    }

    const updated = {
        ...existing,
        sku: nextSku || existing.sku,
        name: nextName,
        description: nextDescription,
        category: nextCategory || existing.category,
        price: roundCurrency(nextPrice),
        stock: nextStock,
        updatedAt: new Date().toISOString(),
    }

    store.products[index] = updated
    return NextResponse.json({ item: updated }, { status: 200 })
}

export async function PATCH(request: Request, context: RouteContext) {
    return updateProduct(request, context)
}

export async function PUT(request: Request, context: RouteContext) {
    return updateProduct(request, context)
}

export async function DELETE(_request: Request, context: RouteContext) {
    const { id } = await context.params
    const store = getDemoStore()
    const index = store.products.findIndex((p) => p.id === id)

    if (index === -1) {
        return NextResponse.json({ error: 'Product niet gevonden' }, { status: 404 })
    }

    store.products.splice(index, 1)
    return NextResponse.json({ deleted: true, id }, { status: 200 })
}
