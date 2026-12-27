import crypto from 'crypto'

export type DemoProduct = {
    id: string
    sku: string
    name: string
    description: string
    category: string
    price: number
    stock: number
    createdAt: string
    updatedAt: string
}

export type DemoOrderItem = {
    productId: string
    name: string
    quantity: number
    unitPrice: number
}

export type DemoOrder = {
    id: string
    items: DemoOrderItem[]
    customer: {
        fullName: string
        email: string
        street: string
        postalCode: string
        city: string
    }
    paymentMethod: 'ideal' | 'creditcard' | 'paypal'
    paymentStatus: 'paid'
    subtotal: number
    vat: number
    total: number
    createdAt: string
}

export type DemoAccount = {
    id: string
    fullName: string
    email: string
    linkedOrderId: string | null
    createdAt: string
}

type DemoStoreState = {
    products: DemoProduct[]
    orders: DemoOrder[]
    accounts: DemoAccount[]
}

const SEED_TIMESTAMP = '2026-01-15T09:00:00.000Z'

function createInitialProducts(): DemoProduct[] {
    return [
        {
            id: 'prod-kb-01',
            sku: 'QA-KB-001',
            name: 'Mechanical Keyboard Pro',
            description: 'Compact 75% hot-swappable mechanisch toetsenbord met stille tactile switches.',
            category: 'Peripherals',
            price: 149.0,
            stock: 18,
            createdAt: SEED_TIMESTAMP,
            updatedAt: SEED_TIMESTAMP,
        },
        {
            id: 'prod-hub-02',
            sku: 'QA-HUB-002',
            name: 'USB-C Thunderbolt Dock',
            description: '11-in-1 aluminium docking station met dual 4K HDMI en 100W Power Delivery.',
            category: 'Accessories',
            price: 89.5,
            stock: 25,
            createdAt: SEED_TIMESTAMP,
            updatedAt: SEED_TIMESTAMP,
        },
        {
            id: 'prod-hs-03',
            sku: 'QA-HS-003',
            name: 'Studio ANC Headset',
            description: 'Draadloze noise-cancelling headset met multipoint Bluetooth en kristalheldere microfoon.',
            category: 'Audio',
            price: 199.0,
            stock: 12,
            createdAt: SEED_TIMESTAMP,
            updatedAt: SEED_TIMESTAMP,
        },
        {
            id: 'prod-lt-04',
            sku: 'QA-LT-004',
            name: 'Monitor Lightbar LED',
            description: 'Asymmetrische bureaulamp zonder schermreflectie met instelbare kleurtemperatuur.',
            category: 'Workspace',
            price: 64.95,
            stock: 30,
            createdAt: SEED_TIMESTAMP,
            updatedAt: SEED_TIMESTAMP,
        },
    ]
}

const globalForDemo = globalThis as unknown as { __portfolioDemoStore?: DemoStoreState }

export function getDemoStore(): DemoStoreState {
    if (!globalForDemo.__portfolioDemoStore) {
        globalForDemo.__portfolioDemoStore = {
            products: createInitialProducts(),
            orders: [],
            accounts: [],
        }
    }
    return globalForDemo.__portfolioDemoStore
}

export function resetDemoStore(): DemoStoreState {
    globalForDemo.__portfolioDemoStore = {
        products: createInitialProducts(),
        orders: [],
        accounts: [],
    }
    return globalForDemo.__portfolioDemoStore
}

export function generateDemoId(prefix: string): string {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
}

export function roundCurrency(value: number): number {
    return Math.round(value * 100) / 100
}

export const DEMO_CONTRACT_SPEC = {
    openapi: '3.1.0',
    info: {
        title: 'Portfolio E-Commerce Demo API',
        version: '1.0.0',
        description:
            'REST CRUD & Checkout contract voor API-, UI- en Contract Testing demonstraties.',
    },
    paths: {
        '/api/demo/products': {
            get: {
                summary: 'List all demo products',
                responses: {
                    '200': {
                        description: 'Product collection',
                        requiredFields: ['items', 'total'],
                        itemSchema: {
                            id: 'string',
                            sku: 'string',
                            name: 'string',
                            description: 'string',
                            category: 'string',
                            price: 'number',
                            stock: 'integer',
                            createdAt: 'iso-date-string',
                            updatedAt: 'iso-date-string',
                        },
                    },
                },
            },
            post: {
                summary: 'Create a new product',
                requiredBody: ['name', 'price'],
                responses: {
                    '201': { description: 'Created product', requiredFields: ['item'] },
                    '400': { description: 'Validation error', requiredFields: ['error', 'fields'] },
                },
            },
        },
        '/api/demo/products/{id}': {
            get: {
                summary: 'Get a single product by ID',
                responses: {
                    '200': { description: 'Product found', requiredFields: ['item'] },
                    '404': { description: 'Not found', requiredFields: ['error'] },
                },
            },
            patch: {
                summary: 'Update product fields',
                responses: {
                    '200': { description: 'Updated product', requiredFields: ['item'] },
                    '400': { description: 'Validation error', requiredFields: ['error', 'fields'] },
                    '404': { description: 'Not found', requiredFields: ['error'] },
                },
            },
            delete: {
                summary: 'Delete a product by ID',
                responses: {
                    '200': { description: 'Deleted confirmation', requiredFields: ['deleted', 'id'] },
                    '404': { description: 'Not found', requiredFields: ['error'] },
                },
            },
        },
        '/api/demo/orders': {
            post: {
                summary: 'Create checkout order & process simulated payment',
                requiredBody: ['items', 'customer', 'paymentMethod'],
                responses: {
                    '201': { description: 'Order paid', requiredFields: ['order'] },
                    '400': { description: 'Validation error', requiredFields: ['error'] },
                },
            },
        },
        '/api/demo/accounts': {
            post: {
                summary: 'Create customer account and optionally link an order',
                requiredBody: ['fullName', 'email', 'password'],
                responses: {
                    '201': { description: 'Account created', requiredFields: ['account'] },
                    '400': { description: 'Validation error', requiredFields: ['error'] },
                },
            },
        },
    },
}
