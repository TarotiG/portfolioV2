import { NextResponse } from 'next/server'
import { DEMO_CONTRACT_SPEC } from '@/lib/demo-store'

export async function GET() {
    return NextResponse.json(DEMO_CONTRACT_SPEC, { status: 200 })
}
