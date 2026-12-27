import { NextResponse } from 'next/server'
import { resetDemoStore } from '@/lib/demo-store'

export async function POST() {
    const store = resetDemoStore()
    return NextResponse.json(
        {
            reset: true,
            items: store.products,
            total: store.products.length,
        },
        { status: 200 }
    )
}
