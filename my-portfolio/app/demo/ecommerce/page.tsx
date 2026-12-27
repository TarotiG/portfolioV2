import type { Metadata } from 'next'
import EcommerceDemoApp from '@/components/demo/EcommerceDemoApp'

export const metadata: Metadata = {
    title: 'QualityShop Sandbox — E-Commerce UI & API Demo',
    description:
        'Interactieve e-commerce mini web-app voor het demonstreren van UI E2E flows, REST CRUD API testing en Contract Testing.',
}

export default function EcommerceDemoPage() {
    return <EcommerceDemoApp />
}
