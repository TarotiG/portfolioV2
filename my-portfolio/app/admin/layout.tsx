import Link from 'next/link'
import { auth, signOut } from '@/auth'

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const session = await auth()

    if (!session?.user) {
        return <>{children}</>
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
                <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F2236] font-mono text-xs font-semibold text-white">
                            TG
                        </span>
                        <div>
                            <span className="text-sm font-bold tracking-tight text-slate-900 block leading-tight">
                                Admin Dashboard
                            </span>
                            <span className="font-mono text-[11px] text-teal-700 block leading-tight">
                                Portfolio &amp; Live Demo Beheer
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <Link
                            href="/demo/ecommerce"
                            target="_blank"
                            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition"
                        >
                            E-Commerce Sandbox ↗
                        </Link>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition"
                        >
                            ← Portfolio
                        </Link>
                        <form
                            action={async () => {
                                'use server'
                                await signOut({ redirectTo: '/admin/login' })
                            }}
                        >
                            <button
                                type="submit"
                                className="inline-flex items-center rounded-lg bg-[#0F2236] hover:bg-[#17324e] px-3.5 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
                            >
                                Uitloggen
                            </button>
                        </form>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-6 py-10">{children}</main>
        </div>
    )
}