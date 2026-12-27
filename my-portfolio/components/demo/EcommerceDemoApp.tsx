'use client'

import { useCallback, useEffect, useState } from 'react'
import type { DemoAccount, DemoOrder, DemoProduct } from '@/lib/demo-store'

type ActiveTab = 'ui' | 'api'
type UiStep = 'add-product' | 'checkout' | 'payment' | 'create-account' | 'complete'

type CartItem = {
    product: DemoProduct
    quantity: number
}

type ApiLog = {
    method: string
    endpoint: string
    status: number
    durationMs: number
    payload: unknown
    contractValid?: boolean
    contractNotes?: string[]
}

const STEP_LABELS: { id: UiStep; index: string; label: string }[] = [
    { id: 'add-product', index: '01', label: 'Product kiezen' },
    { id: 'checkout', index: '02', label: 'Checkout' },
    { id: 'payment', index: '03', label: 'Betaling' },
    { id: 'create-account', index: '04', label: 'Account aanmaken' },
]

function formatEuro(amount: number) {
    return new Intl.NumberFormat('nl-NL', {
        style: 'currency',
        currency: 'EUR',
    }).format(amount)
}

function validateProductContract(item: unknown): { valid: boolean; notes: string[] } {
    if (!item || typeof item !== 'object') {
        return { valid: false, notes: ['Response object ontbreekt'] }
    }
    const obj = item as Record<string, unknown>
    const checks: [string, boolean][] = [
        ['id: string', typeof obj.id === 'string' && obj.id.length > 0],
        ['sku: string', typeof obj.sku === 'string' && obj.sku.length > 0],
        ['name: string', typeof obj.name === 'string' && obj.name.length > 0],
        ['price: number > 0', typeof obj.price === 'number' && obj.price > 0],
        ['stock: integer >= 0', typeof obj.stock === 'number' && Number.isInteger(obj.stock) && obj.stock >= 0],
        ['createdAt: ISO string', typeof obj.createdAt === 'string'],
    ]
    const failed = checks.filter(([, ok]) => !ok).map(([label]) => `Mislukt: ${label}`)
    return {
        valid: failed.length === 0,
        notes: failed.length === 0 ? ['Alle verplichte velden voldoen aan OpenAPI contract v1.0.0'] : failed,
    }
}

export default function EcommerceDemoApp() {
    const [tab, setTab] = useState<ActiveTab>('ui')
    const [products, setProducts] = useState<DemoProduct[]>([])
    const [loadingProducts, setLoadingProducts] = useState(true)

    // UI E2E Flow state
    const [step, setStep] = useState<UiStep>('add-product')
    const [cart, setCart] = useState<CartItem[]>([])
    const [customer, setCustomer] = useState({
        fullName: 'Alex de Vries',
        email: 'alex.devries@example.nl',
        street: 'Herengracht 182',
        postalCode: '1016 BR',
        city: 'Amsterdam',
    })
    const [paymentMethod, setPaymentMethod] = useState<'ideal' | 'creditcard' | 'paypal'>('ideal')
    const [submittingOrder, setSubmittingOrder] = useState(false)
    const [completedOrder, setCompletedOrder] = useState<DemoOrder | null>(null)
    const [uiError, setUiError] = useState('')

    const [accountForm, setAccountForm] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
    })
    const [submittingAccount, setSubmittingAccount] = useState(false)
    const [createdAccount, setCreatedAccount] = useState<DemoAccount | null>(null)

    // API CRUD Workbench state
    const [apiLog, setApiLog] = useState<ApiLog | null>(null)
    const [apiBusy, setApiBusy] = useState(false)
    const [newProduct, setNewProduct] = useState({
        name: 'Ergonomic Vertical Mouse',
        sku: 'QA-MS-009',
        category: 'Peripherals',
        price: '79.95',
        stock: '15',
        description: 'Draadloze ergonomische muis met instelbare DPI.',
    })
    const [editTargetId, setEditTargetId] = useState<string>('')
    const [editPrice, setEditPrice] = useState<string>('')
    const [editStock, setEditStock] = useState<string>('')

    const fetchProducts = useCallback(async (recordLog = false) => {
        setLoadingProducts(true)
        const start = performance.now()
        try {
            const res = await fetch('/api/demo/products', { cache: 'no-store' })
            const data = await res.json()
            const durationMs = Math.round(performance.now() - start)
            const list: DemoProduct[] = Array.isArray(data.items) ? data.items : []
            setProducts(list)
            if (list.length > 0 && !editTargetId) {
                setEditTargetId(list[0].id)
                setEditPrice(String(list[0].price))
                setEditStock(String(list[0].stock))
            }
            if (recordLog) {
                const firstCheck = list[0]
                    ? validateProductContract(list[0])
                    : { valid: true, notes: ['Lege lijst voldoet aan array-contract'] }
                setApiLog({
                    method: 'GET',
                    endpoint: '/api/demo/products',
                    status: res.status,
                    durationMs,
                    payload: data,
                    contractValid:
                        Array.isArray(data.items) &&
                        typeof data.total === 'number' &&
                        firstCheck.valid,
                    contractNotes: firstCheck.notes,
                })
            }
        } finally {
            setLoadingProducts(false)
        }
    }, [editTargetId])

    useEffect(() => {
        fetchProducts(false)
    }, [fetchProducts])

    // Sync edit defaults when target changes
    function handleSelectEditProduct(id: string) {
        setEditTargetId(id)
        const found = products.find((p) => p.id === id)
        if (found) {
            setEditPrice(String(found.price))
            setEditStock(String(found.stock))
        }
    }

    // Cart helpers
    function addToCart(product: DemoProduct) {
        setUiError('')
        setCart((prev) => {
            const existing = prev.find((i) => i.product.id === product.id)
            if (existing) {
                return prev.map((i) =>
                    i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
                )
            }
            return [...prev, { product, quantity: 1 }]
        })
    }

    function updateQuantity(productId: string, delta: number) {
        setCart((prev) =>
            prev
                .map((i) =>
                    i.product.id === productId
                        ? { ...i, quantity: i.quantity + delta }
                        : i
                )
                .filter((i) => i.quantity > 0)
        )
    }

    const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0)
    const subtotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
    const vat = Math.round(subtotal * 0.21 * 100) / 100
    const total = Math.round((subtotal + vat) * 100) / 100

    function goToCheckout() {
        if (cart.length === 0) {
            setUiError('Voeg eerst minimaal één product toe aan je winkelwagen.')
            return
        }
        setUiError('')
        setStep('checkout')
    }

    function handleCheckoutSubmit(e: React.FormEvent) {
        e.preventDefault()
        setUiError('')
        setStep('payment')
    }

    async function handlePaymentSubmit(e: React.FormEvent) {
        e.preventDefault()
        setSubmittingOrder(true)
        setUiError('')
        try {
            const res = await fetch('/api/demo/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items: cart.map((i) => ({
                        productId: i.product.id,
                        quantity: i.quantity,
                    })),
                    customer,
                    paymentMethod,
                }),
            })
            const data = await res.json()
            if (!res.ok) {
                setUiError(data.error || 'Betaling kon niet worden verwerkt.')
                return
            }
            setCompletedOrder(data.order)
            setAccountForm({
                fullName: customer.fullName,
                email: customer.email,
                password: '',
                confirmPassword: '',
            })
            setStep('create-account')
        } finally {
            setSubmittingOrder(false)
        }
    }

    async function handleCreateAccountSubmit(e: React.FormEvent) {
        e.preventDefault()
        setUiError('')
        if (accountForm.password.length < 6) {
            setUiError('Wachtwoord moet minimaal 6 tekens bevatten.')
            return
        }
        if (accountForm.password !== accountForm.confirmPassword) {
            setUiError('Wachtwoorden komen niet overeen.')
            return
        }

        setSubmittingAccount(true)
        try {
            const res = await fetch('/api/demo/accounts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fullName: accountForm.fullName,
                    email: accountForm.email,
                    password: accountForm.password,
                    linkedOrderId: completedOrder?.id ?? null,
                }),
            })
            const data = await res.json()
            if (!res.ok) {
                setUiError(data.error || 'Account aanmaken mislukt.')
                return
            }
            setCreatedAccount(data.account)
            setStep('complete')
        } finally {
            setSubmittingAccount(false)
        }
    }

    function resetUiFlow() {
        setCart([])
        setCompletedOrder(null)
        setCreatedAccount(null)
        setUiError('')
        setStep('add-product')
    }

    // API CRUD actions
    async function handleApiCreate(e: React.FormEvent) {
        e.preventDefault()
        setApiBusy(true)
        const start = performance.now()
        try {
            const res = await fetch('/api/demo/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: newProduct.name,
                    sku: newProduct.sku,
                    category: newProduct.category,
                    price: Number(newProduct.price),
                    stock: Number(newProduct.stock),
                    description: newProduct.description,
                }),
            })
            const data = await res.json()
            const durationMs = Math.round(performance.now() - start)
            const check = res.ok
                ? validateProductContract(data.item)
                : { valid: typeof data.error === 'string', notes: ['Error contract (400) geverifieerd'] }
            setApiLog({
                method: 'POST',
                endpoint: '/api/demo/products',
                status: res.status,
                durationMs,
                payload: data,
                contractValid: check.valid,
                contractNotes: check.notes,
            })
            await fetchProducts(false)
            if (res.ok && data.item?.id) {
                setEditTargetId(data.item.id)
                setEditPrice(String(data.item.price))
                setEditStock(String(data.item.stock))
            }
        } finally {
            setApiBusy(false)
        }
    }

    async function handleApiUpdate(e: React.FormEvent) {
        e.preventDefault()
        if (!editTargetId) return
        setApiBusy(true)
        const start = performance.now()
        try {
            const res = await fetch(`/api/demo/products/${editTargetId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    price: Number(editPrice),
                    stock: Number(editStock),
                }),
            })
            const data = await res.json()
            const durationMs = Math.round(performance.now() - start)
            const check = res.ok
                ? validateProductContract(data.item)
                : { valid: typeof data.error === 'string', notes: ['Error contract geverifieerd'] }
            setApiLog({
                method: 'PATCH',
                endpoint: `/api/demo/products/${editTargetId}`,
                status: res.status,
                durationMs,
                payload: data,
                contractValid: check.valid,
                contractNotes: check.notes,
            })
            await fetchProducts(false)
        } finally {
            setApiBusy(false)
        }
    }

    async function handleApiDelete(id: string) {
        setApiBusy(true)
        const start = performance.now()
        try {
            const res = await fetch(`/api/demo/products/${id}`, {
                method: 'DELETE',
            })
            const data = await res.json()
            const durationMs = Math.round(performance.now() - start)
            setApiLog({
                method: 'DELETE',
                endpoint: `/api/demo/products/${id}`,
                status: res.status,
                durationMs,
                payload: data,
                contractValid: res.ok ? data.deleted === true && data.id === id : typeof data.error === 'string',
                contractNotes: [res.ok ? 'Delete contract { deleted: true, id } geldig' : '404 contract geldig'],
            })
            setCart((prev) => prev.filter((c) => c.product.id !== id))
            await fetchProducts(false)
        } finally {
            setApiBusy(false)
        }
    }

    async function handleApiReset() {
        setApiBusy(true)
        const start = performance.now()
        try {
            const res = await fetch('/api/demo/reset', { method: 'POST' })
            const data = await res.json()
            const durationMs = Math.round(performance.now() - start)
            setApiLog({
                method: 'POST',
                endpoint: '/api/demo/reset',
                status: res.status,
                durationMs,
                payload: data,
                contractValid: data.reset === true,
                contractNotes: ['Seed dataset succesvol hersteld'],
            })
            resetUiFlow()
            await fetchProducts(false)
        } finally {
            setApiBusy(false)
        }
    }

    async function handleViewContract() {
        setApiBusy(true)
        const start = performance.now()
        try {
            const res = await fetch('/api/demo/contract', { cache: 'no-store' })
            const data = await res.json()
            const durationMs = Math.round(performance.now() - start)
            setApiLog({
                method: 'GET',
                endpoint: '/api/demo/contract',
                status: res.status,
                durationMs,
                payload: data,
                contractValid: data.openapi === '3.1.0',
                contractNotes: ['OpenAPI 3.1.0 contract opgehaald'],
            })
        } finally {
            setApiBusy(false)
        }
    }

    const activeStepIndex =
        step === 'complete'
            ? STEP_LABELS.length
            : STEP_LABELS.findIndex((s) => s.id === step)

    return (
        <div
            data-testid="ecommerce-demo-root"
            className="min-h-screen bg-slate-50 text-slate-900 flex flex-col"
        >
            {/* Mini App Header */}
            <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-3">
                <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F2236] font-mono text-xs font-bold text-white">
                            QA
                        </span>
                        <div>
                            <h1 className="text-sm font-bold tracking-tight text-slate-900 leading-tight">
                                QualityShop Sandbox
                            </h1>
                            <p className="text-xs text-slate-500">
                                E-Commerce UI Flow &amp; REST CRUD / Contract API
                            </p>
                        </div>
                    </div>

                    {/* Tab Switcher */}
                    <div
                        role="tablist"
                        aria-label="Demo weergave"
                        className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200/80"
                    >
                        <button
                            type="button"
                            role="tab"
                            data-testid="tab-ui-flow"
                            aria-selected={tab === 'ui'}
                            onClick={() => setTab('ui')}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                                tab === 'ui'
                                    ? 'bg-white text-slate-900 shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            Storefront UI Flow
                        </button>
                        <button
                            type="button"
                            role="tab"
                            data-testid="tab-api-crud"
                            aria-selected={tab === 'api'}
                            onClick={() => {
                                setTab('api')
                                if (!apiLog) fetchProducts(true)
                            }}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                                tab === 'api'
                                    ? 'bg-white text-slate-900 shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            API CRUD &amp; Contract
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6">
                {tab === 'ui' ? (
                    <div className="space-y-6">
                        {/* 4-Step Progress Stepper */}
                        <ol
                            aria-label="Bestelproces"
                            className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
                        >
                            {STEP_LABELS.map((s, idx) => {
                                const isDone = idx < activeStepIndex
                                const isCurrent = idx === activeStepIndex
                                return (
                                    <li
                                        key={s.id}
                                        data-testid={`stepper-${s.id}`}
                                        className={`rounded-xl border px-3.5 py-2.5 flex items-center gap-2.5 text-xs transition ${
                                            isCurrent
                                                ? 'bg-[#0F2236] border-[#0F2236] text-white shadow-xs'
                                                : isDone
                                                ? 'bg-teal-700/10 border-teal-700/20 text-teal-900'
                                                : 'bg-white border-slate-200 text-slate-500'
                                        }`}
                                    >
                                        <span className="font-mono font-semibold">
                                            {isDone ? '✓' : s.index}
                                        </span>
                                        <span className="font-semibold truncate">{s.label}</span>
                                    </li>
                                )
                            })}
                        </ol>

                        {uiError && (
                            <div
                                role="alert"
                                data-testid="ui-error-banner"
                                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
                            >
                                {uiError}
                            </div>
                        )}

                        {/* STEP 1: Add Product */}
                        {step === 'add-product' && (
                            <div className="grid lg:grid-cols-12 gap-6 items-start">
                                <div className="lg:col-span-8 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-base font-bold text-slate-900">
                                            Productcatalogus
                                        </h2>
                                        <span className="font-mono text-xs text-slate-500">
                                            GET /api/demo/products ({products.length})
                                        </span>
                                    </div>

                                    {loadingProducts ? (
                                        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                                            Producten laden...
                                        </div>
                                    ) : (
                                        <div className="grid sm:grid-cols-2 gap-4">
                                            {products.map((product) => (
                                                <article
                                                    key={product.id}
                                                    data-testid={`product-card-${product.id}`}
                                                    className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-4 shadow-xs"
                                                >
                                                    <div>
                                                        <div className="flex items-center justify-between gap-2 mb-1.5">
                                                            <span className="font-mono text-[11px] text-teal-700 font-semibold">
                                                                {product.sku}
                                                            </span>
                                                            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                                                {product.category}
                                                            </span>
                                                        </div>
                                                        <h3 className="text-sm font-bold text-slate-900">
                                                            {product.name}
                                                        </h3>
                                                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                                                            {product.description}
                                                        </p>
                                                    </div>

                                                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                                                        <div>
                                                            <div className="text-sm font-bold text-slate-900">
                                                                {formatEuro(product.price)}
                                                            </div>
                                                            <div className="text-[11px] text-slate-500">
                                                                Voorraad: {product.stock}
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            data-testid={`add-to-cart-${product.id}`}
                                                            onClick={() => addToCart(product)}
                                                            className="rounded-lg bg-[#0F2236] hover:bg-[#17324e] px-3 py-2 text-xs font-semibold text-white transition cursor-pointer"
                                                        >
                                                            + Toevoegen
                                                        </button>
                                                    </div>
                                                </article>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Cart Summary */}
                                <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                        <h2 className="text-sm font-bold text-slate-900">
                                            Winkelwagen
                                        </h2>
                                        <span
                                            data-testid="cart-count"
                                            className="font-mono text-xs px-2 py-0.5 rounded bg-teal-700/10 text-teal-800 font-semibold"
                                        >
                                            {cartCount} items
                                        </span>
                                    </div>

                                    {cart.length === 0 ? (
                                        <p className="text-xs text-slate-500 py-4 text-center">
                                            Nog geen producten toegevoegd. Klik op &ldquo;+ Toevoegen&rdquo; om te starten.
                                        </p>
                                    ) : (
                                        <ul className="divide-y divide-slate-100 text-xs">
                                            {cart.map((entry) => (
                                                <li
                                                    key={entry.product.id}
                                                    className="py-2.5 flex items-center justify-between gap-2"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-slate-900 truncate">
                                                            {entry.product.name}
                                                        </p>
                                                        <p className="text-slate-500">
                                                            {formatEuro(entry.product.price)}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        <button
                                                            type="button"
                                                            aria-label="Verminder aantal"
                                                            onClick={() => updateQuantity(entry.product.id, -1)}
                                                            className="h-6 w-6 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                                                        >
                                                            −
                                                        </button>
                                                        <span className="font-mono w-5 text-center">
                                                            {entry.quantity}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            aria-label="Verhoog aantal"
                                                            onClick={() => updateQuantity(entry.product.id, 1)}
                                                            className="h-6 w-6 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                    <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs">
                                        <div className="flex justify-between text-slate-500">
                                            <span>Subtotaal</span>
                                            <span>{formatEuro(subtotal)}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-500">
                                            <span>BTW (21%)</span>
                                            <span>{formatEuro(vat)}</span>
                                        </div>
                                        <div className="flex justify-between text-sm font-bold text-slate-900 pt-1">
                                            <span>Totaal</span>
                                            <span data-testid="cart-total">{formatEuro(total)}</span>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        data-testid="proceed-to-checkout"
                                        onClick={goToCheckout}
                                        disabled={cart.length === 0}
                                        className="w-full rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-45 px-4 py-2.5 text-xs font-semibold text-white transition cursor-pointer"
                                    >
                                        Naar checkout →
                                    </button>
                                </aside>
                            </div>
                        )}

                        {/* STEP 2: Checkout */}
                        {step === 'checkout' && (
                            <form
                                onSubmit={handleCheckoutSubmit}
                                data-testid="checkout-form"
                                className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5 max-w-2xl"
                            >
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Stap 2 · Verzendgegevens (Checkout)
                                    </h2>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Controleer of pas de bezorggegevens aan voordat je doorgaat naar de betaling.
                                    </p>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4 text-xs">
                                    <div>
                                        <label className="block font-medium text-slate-700 mb-1">
                                            Volledige naam
                                        </label>
                                        <input
                                            data-testid="checkout-name"
                                            required
                                            value={customer.fullName}
                                            onChange={(e) =>
                                                setCustomer({ ...customer, fullName: e.target.value })
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:border-teal-700"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-medium text-slate-700 mb-1">
                                            E-mailadres
                                        </label>
                                        <input
                                            data-testid="checkout-email"
                                            type="email"
                                            required
                                            value={customer.email}
                                            onChange={(e) =>
                                                setCustomer({ ...customer, email: e.target.value })
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:border-teal-700"
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="block font-medium text-slate-700 mb-1">
                                            Straat en huisnummer
                                        </label>
                                        <input
                                            data-testid="checkout-street"
                                            required
                                            value={customer.street}
                                            onChange={(e) =>
                                                setCustomer({ ...customer, street: e.target.value })
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:border-teal-700"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-medium text-slate-700 mb-1">
                                            Postcode
                                        </label>
                                        <input
                                            data-testid="checkout-postal"
                                            required
                                            value={customer.postalCode}
                                            onChange={(e) =>
                                                setCustomer({ ...customer, postalCode: e.target.value })
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:border-teal-700"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-medium text-slate-700 mb-1">
                                            Plaats
                                        </label>
                                        <input
                                            data-testid="checkout-city"
                                            required
                                            value={customer.city}
                                            onChange={(e) =>
                                                setCustomer({ ...customer, city: e.target.value })
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:border-teal-700"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setStep('add-product')}
                                        className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                                    >
                                        ← Terug naar catalogus
                                    </button>
                                    <button
                                        type="submit"
                                        data-testid="proceed-to-payment"
                                        className="rounded-lg bg-teal-700 hover:bg-teal-800 px-5 py-2.5 text-xs font-semibold text-white transition cursor-pointer"
                                    >
                                        Door naar betaling ({formatEuro(total)}) →
                                    </button>
                                </div>
                            </form>
                        )}

                        {/* STEP 3: Payment */}
                        {step === 'payment' && (
                            <form
                                onSubmit={handlePaymentSubmit}
                                data-testid="payment-form"
                                className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5 max-w-2xl"
                            >
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Stap 3 · Gesimuleerde Betaling
                                    </h2>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Roept <code className="font-mono text-teal-800">POST /api/demo/orders</code> aan en berekent subtotaal, 21% BTW en totaal.
                                    </p>
                                </div>

                                <div className="grid sm:grid-cols-3 gap-3">
                                    {[
                                        { id: 'ideal', label: 'iDEAL', desc: 'Directe bankbetaling' },
                                        { id: 'creditcard', label: 'Creditcard', desc: 'Visa / Mastercard' },
                                        { id: 'paypal', label: 'PayPal', desc: 'Express betaling' },
                                    ].map((method) => (
                                        <button
                                            key={method.id}
                                            type="button"
                                            data-testid={`payment-method-${method.id}`}
                                            onClick={() =>
                                                setPaymentMethod(
                                                    method.id as 'ideal' | 'creditcard' | 'paypal'
                                                )
                                            }
                                            className={`text-left rounded-xl border p-3.5 transition cursor-pointer ${
                                                paymentMethod === method.id
                                                    ? 'border-teal-700 bg-teal-700/[0.06] ring-1 ring-teal-700'
                                                    : 'border-slate-200 hover:border-slate-300'
                                            }`}
                                        >
                                            <div className="text-xs font-bold text-slate-900">
                                                {method.label}
                                            </div>
                                            <div className="text-[11px] text-slate-500 mt-0.5">
                                                {method.desc}
                                            </div>
                                        </button>
                                    ))}
                                </div>

                                <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-4 text-xs space-y-1">
                                    <div className="flex justify-between">
                                        <span className="text-slate-500">Ontvanger</span>
                                        <span className="font-medium text-slate-900">{customer.fullName}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-500">Adres</span>
                                        <span className="font-medium text-slate-900">
                                            {customer.street}, {customer.postalCode} {customer.city}
                                        </span>
                                    </div>
                                    <div className="flex justify-between pt-2 border-t border-slate-200 mt-2 text-sm font-bold text-slate-900">
                                        <span>Te betalen bedrag</span>
                                        <span>{formatEuro(total)}</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setStep('checkout')}
                                        className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                                    >
                                        ← Terug naar checkout
                                    </button>
                                    <button
                                        type="submit"
                                        data-testid="submit-payment"
                                        disabled={submittingOrder}
                                        className="rounded-lg bg-[#0F2236] hover:bg-[#17324e] disabled:opacity-50 px-5 py-2.5 text-xs font-semibold text-white transition cursor-pointer"
                                    >
                                        {submittingOrder ? 'Betaling verwerken...' : 'Bestelling betalen ✓'}
                                    </button>
                                </div>
                            </form>
                        )}

                        {/* STEP 4: Create Account */}
                        {step === 'create-account' && completedOrder && (
                            <form
                                onSubmit={handleCreateAccountSubmit}
                                data-testid="create-account-form"
                                className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5 max-w-2xl"
                            >
                                <div className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-xs text-teal-900 flex flex-wrap items-center justify-between gap-2">
                                    <span>
                                        <strong>Betaling geslaagd!</strong> Bestelling{' '}
                                        <code data-testid="confirmed-order-id" className="font-mono font-bold">
                                            {completedOrder.id}
                                        </code>{' '}
                                        is bevestigd ({formatEuro(completedOrder.total)}).
                                    </span>
                                    <span className="font-mono text-[11px] uppercase font-semibold">
                                        PAID
                                    </span>
                                </div>

                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Stap 4 · Account aanmaken
                                    </h2>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Maak een account aan via <code className="font-mono text-teal-800">POST /api/demo/accounts</code> om je bestelling te koppelen en te volgen.
                                    </p>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4 text-xs">
                                    <div>
                                        <label className="block font-medium text-slate-700 mb-1">
                                            Naam
                                        </label>
                                        <input
                                            data-testid="account-name"
                                            required
                                            value={accountForm.fullName}
                                            onChange={(e) =>
                                                setAccountForm({ ...accountForm, fullName: e.target.value })
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:border-teal-700"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-medium text-slate-700 mb-1">
                                            E-mailadres
                                        </label>
                                        <input
                                            data-testid="account-email"
                                            type="email"
                                            required
                                            value={accountForm.email}
                                            onChange={(e) =>
                                                setAccountForm({ ...accountForm, email: e.target.value })
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:border-teal-700"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-medium text-slate-700 mb-1">
                                            Wachtwoord (min. 6 tekens)
                                        </label>
                                        <input
                                            data-testid="account-password"
                                            type="password"
                                            required
                                            minLength={6}
                                            value={accountForm.password}
                                            onChange={(e) =>
                                                setAccountForm({ ...accountForm, password: e.target.value })
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:border-teal-700"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-medium text-slate-700 mb-1">
                                            Bevestig wachtwoord
                                        </label>
                                        <input
                                            data-testid="account-confirm-password"
                                            type="password"
                                            required
                                            minLength={6}
                                            value={accountForm.confirmPassword}
                                            onChange={(e) =>
                                                setAccountForm({
                                                    ...accountForm,
                                                    confirmPassword: e.target.value,
                                                })
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:border-teal-700"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-end pt-4 border-t border-slate-100">
                                    <button
                                        type="submit"
                                        data-testid="submit-create-account"
                                        disabled={submittingAccount}
                                        className="rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-50 px-5 py-2.5 text-xs font-semibold text-white transition cursor-pointer"
                                    >
                                        {submittingAccount ? 'Account aanmaken...' : 'Account aanmaken & afronden'}
                                    </button>
                                </div>
                            </form>
                        )}

                        {/* COMPLETE STATE */}
                        {step === 'complete' && completedOrder && createdAccount && (
                            <div
                                data-testid="flow-complete-card"
                                className="rounded-xl border border-teal-200 bg-white p-7 shadow-xs max-w-2xl space-y-5"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="h-10 w-10 rounded-full bg-teal-700/10 text-teal-800 flex items-center justify-center font-bold">
                                        ✓
                                    </span>
                                    <div>
                                        <h2 className="text-base font-bold text-slate-900">
                                            Volledige E2E-flow afgerond!
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            add-product → checkout → payment → create-account succesvol doorlopen.
                                        </p>
                                    </div>
                                </div>

                                <dl className="grid sm:grid-cols-2 gap-4 rounded-lg bg-slate-50 border border-slate-200/80 p-4 text-xs">
                                    <div>
                                        <dt className="font-mono text-slate-500">Order ID</dt>
                                        <dd data-testid="final-order-id" className="font-mono font-bold text-slate-900 mt-0.5">
                                            {completedOrder.id}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="font-mono text-slate-500">Account ID</dt>
                                        <dd data-testid="final-account-id" className="font-mono font-bold text-slate-900 mt-0.5">
                                            {createdAccount.id}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="font-mono text-slate-500">Klant</dt>
                                        <dd className="font-medium text-slate-900 mt-0.5">
                                            {createdAccount.fullName} ({createdAccount.email})
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="font-mono text-slate-500">Betaald totaal</dt>
                                        <dd className="font-bold text-teal-800 mt-0.5">
                                            {formatEuro(completedOrder.total)} ({completedOrder.paymentMethod})
                                        </dd>
                                    </div>
                                </dl>

                                <button
                                    type="button"
                                    data-testid="restart-e2e-flow"
                                    onClick={resetUiFlow}
                                    className="rounded-lg bg-[#0F2236] hover:bg-[#17324e] px-5 py-2.5 text-xs font-semibold text-white transition cursor-pointer"
                                >
                                    Nieuwe bestelling starten
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    /* TAB 2: API CRUD & Contract Workbench */
                    <div className="space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    REST CRUD &amp; Contract Testing Workbench
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Test live CRUD-operaties op <code className="font-mono text-teal-800">/api/demo/products</code> en verifieer tegen het OpenAPI-contract.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    data-testid="api-get-all"
                                    disabled={apiBusy}
                                    onClick={() => fetchProducts(true)}
                                    className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
                                >
                                    GET /products
                                </button>
                                <button
                                    type="button"
                                    data-testid="api-get-contract"
                                    disabled={apiBusy}
                                    onClick={handleViewContract}
                                    className="rounded-lg border border-teal-700/30 bg-teal-700/10 hover:bg-teal-700/15 px-3 py-1.5 text-xs font-semibold text-teal-900 cursor-pointer"
                                >
                                    GET /contract
                                </button>
                                <button
                                    type="button"
                                    data-testid="api-reset-seed"
                                    disabled={apiBusy}
                                    onClick={handleApiReset}
                                    className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 cursor-pointer"
                                >
                                    ↻ Reset seed
                                </button>
                            </div>
                        </div>

                        <div className="grid lg:grid-cols-12 gap-6 items-start">
                            {/* Left: CREATE + UPDATE + DELETE */}
                            <div className="lg:col-span-6 space-y-5">
                                {/* CREATE (POST) */}
                                <form
                                    onSubmit={handleApiCreate}
                                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono text-xs font-bold text-teal-800">
                                            POST /api/demo/products
                                        </span>
                                        <span className="text-[11px] text-slate-400">Create</span>
                                    </div>
                                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                                        <input
                                            data-testid="api-create-name"
                                            placeholder="Productnaam"
                                            required
                                            value={newProduct.name}
                                            onChange={(e) =>
                                                setNewProduct({ ...newProduct, name: e.target.value })
                                            }
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                                        />
                                        <input
                                            data-testid="api-create-sku"
                                            placeholder="SKU"
                                            value={newProduct.sku}
                                            onChange={(e) =>
                                                setNewProduct({ ...newProduct, sku: e.target.value })
                                            }
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-slate-900 font-mono"
                                        />
                                        <input
                                            data-testid="api-create-price"
                                            type="number"
                                            step="0.01"
                                            placeholder="Prijs (€)"
                                            required
                                            value={newProduct.price}
                                            onChange={(e) =>
                                                setNewProduct({ ...newProduct, price: e.target.value })
                                            }
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                                        />
                                        <input
                                            data-testid="api-create-stock"
                                            type="number"
                                            placeholder="Voorraad"
                                            required
                                            value={newProduct.stock}
                                            onChange={(e) =>
                                                setNewProduct({ ...newProduct, stock: e.target.value })
                                            }
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        data-testid="api-create-submit"
                                        disabled={apiBusy}
                                        className="w-full rounded-lg bg-[#0F2236] hover:bg-[#17324e] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                                    >
                                        Product aanmaken (POST)
                                    </button>
                                </form>

                                {/* UPDATE (PATCH) */}
                                <form
                                    onSubmit={handleApiUpdate}
                                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono text-xs font-bold text-amber-700">
                                            PATCH /api/demo/products/:id
                                        </span>
                                        <span className="text-[11px] text-slate-400">Update</span>
                                    </div>
                                    <div className="space-y-3 text-xs">
                                        <select
                                            data-testid="api-edit-select"
                                            value={editTargetId}
                                            onChange={(e) => handleSelectEditProduct(e.target.value)}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 bg-white"
                                        >
                                            {products.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {p.name} ({p.id})
                                                </option>
                                            ))}
                                        </select>
                                        <div className="grid grid-cols-2 gap-3">
                                            <input
                                                data-testid="api-edit-price"
                                                type="number"
                                                step="0.01"
                                                placeholder="Nieuwe prijs"
                                                value={editPrice}
                                                onChange={(e) => setEditPrice(e.target.value)}
                                                className="rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                                            />
                                            <input
                                                data-testid="api-edit-stock"
                                                type="number"
                                                placeholder="Nieuwe voorraad"
                                                value={editStock}
                                                onChange={(e) => setEditStock(e.target.value)}
                                                className="rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                                            />
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        data-testid="api-edit-submit"
                                        disabled={apiBusy || !editTargetId}
                                        className="w-full rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-45 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                                    >
                                        Product bijwerken (PATCH)
                                    </button>
                                </form>

                                {/* READ & DELETE LIST */}
                                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono text-xs font-bold text-slate-800">
                                            Huidige records ({products.length})
                                        </span>
                                        <span className="text-[11px] text-slate-400">Read / Delete</span>
                                    </div>
                                    <ul className="divide-y divide-slate-100 text-xs">
                                        {products.map((p) => (
                                            <li
                                                key={p.id}
                                                className="py-2 flex items-center justify-between gap-2"
                                            >
                                                <div className="min-w-0">
                                                    <span className="font-semibold text-slate-900">
                                                        {p.name}
                                                    </span>
                                                    <span className="font-mono text-[11px] text-slate-500 ml-2">
                                                        {formatEuro(p.price)} · #{p.stock}
                                                    </span>
                                                </div>
                                                <button
                                                    type="button"
                                                    data-testid={`api-delete-${p.id}`}
                                                    disabled={apiBusy}
                                                    onClick={() => handleApiDelete(p.id)}
                                                    className="shrink-0 text-xs font-semibold text-red-600 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 cursor-pointer"
                                                >
                                                    DELETE
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {/* Right: Live Response & Contract Inspector */}
                            <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-[#0F2236] text-slate-100 p-5 shadow-sm space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                                    <span className="font-mono text-xs font-semibold text-teal-300">
                                        Live Response &amp; Contract Inspector
                                    </span>
                                    {apiLog && (
                                        <div className="flex items-center gap-2 font-mono text-xs">
                                            <span
                                                data-testid="api-response-status"
                                                className={`px-2 py-0.5 rounded font-semibold ${
                                                    apiLog.status >= 200 && apiLog.status < 300
                                                        ? 'bg-teal-500/20 text-teal-300'
                                                        : 'bg-red-500/20 text-red-300'
                                                }`}
                                            >
                                                HTTP {apiLog.status}
                                            </span>
                                            <span className="text-slate-400">{apiLog.durationMs} ms</span>
                                        </div>
                                    )}
                                </div>

                                {apiLog ? (
                                    <>
                                        <div className="font-mono text-xs text-slate-300">
                                            <span className="text-teal-300 font-bold">{apiLog.method}</span>{' '}
                                            {apiLog.endpoint}
                                        </div>

                                        {apiLog.contractValid !== undefined && (
                                            <div
                                                data-testid="contract-check-badge"
                                                className={`rounded-lg px-3 py-2 text-xs font-mono border ${
                                                    apiLog.contractValid
                                                        ? 'bg-teal-500/10 border-teal-400/30 text-teal-200'
                                                        : 'bg-red-500/10 border-red-400/30 text-red-200'
                                                }`}
                                            >
                                                {apiLog.contractValid ? '✓ CONTRACT PASS: ' : '✕ CONTRACT FAIL: '}
                                                {apiLog.contractNotes?.join(' · ')}
                                            </div>
                                        )}

                                        <pre
                                            data-testid="api-response-json"
                                            className="rounded-lg bg-black/30 border border-white/10 p-4 text-[11.5px] font-mono text-slate-200 overflow-x-auto max-h-[420px] leading-relaxed"
                                        >
                                            {JSON.stringify(apiLog.payload, null, 2)}
                                        </pre>
                                    </>
                                ) : (
                                    <p className="text-xs text-slate-400 py-8 text-center">
                                        Voer een GET, POST, PATCH of DELETE request uit om de response en contractvalidatie live te inspecteren.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}
