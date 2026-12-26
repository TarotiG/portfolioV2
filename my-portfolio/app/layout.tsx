import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const plusJakartaSans = Plus_Jakarta_Sans({
    subsets: ['latin'],
    variable: '--font-jakarta',
    display: 'swap',
})

const jetBrainsMono = JetBrains_Mono({
    subsets: ['latin'],
    variable: '--font-jetbrains',
    display: 'swap',
})

export const metadata: Metadata = {
    title: 'Tyron Gysbertha — Test Automation Engineer & Developer',
    description:
        'Portfolio van Tyron Gysbertha: Test Automation Strategy, GenAI & Agentic Test Frameworks, API & Contract Testing en CI/CD.',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html
            lang="nl"
            className={`${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
        >
            <body className="bg-slate-50 text-slate-900 font-sans antialiased selection:bg-teal-700/15 selection:text-teal-900">
                {children}
            </body>
        </html>
    )
}