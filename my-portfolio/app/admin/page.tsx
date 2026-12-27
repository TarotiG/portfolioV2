import SiteContentForm from '@/components/admin/SiteContentForm'
import ProjectManager from '@/components/admin/ProjectManager'
import CertificateForm from '@/components/admin/CertificateForm'
import CertificateList from '@/components/admin/CertificateList'
import { getPortfolioData } from '@/lib/portfolio-data'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
    const { projects, certificates, siteContent, schemaNeedsSync } =
        await getPortfolioData()

    const demoCount = projects.filter((p) => Boolean(p.demoUrl?.trim())).length

    return (
        <div className="space-y-12">
            {/* Page header & quick overview */}
            <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-teal-700 mb-2">
                            Beheeromgeving
                        </p>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                            Portfolio Dashboard
                        </h1>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                        <a
                            href="#admin-content"
                            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 font-medium text-slate-700 transition"
                        >
                            Teksten
                        </a>
                        <a
                            href="#admin-projects"
                            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 font-medium text-slate-700 transition"
                        >
                            Projecten
                        </a>
                        <a
                            href="#admin-certificates"
                            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 font-medium text-slate-700 transition"
                        >
                            Certificaten
                        </a>
                    </div>
                </div>

                {/* Compact stats strip */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                            Projecten
                        </p>
                        <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                            {projects.length}
                        </p>
                    </div>
                    <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                            Live Demo&apos;s
                        </p>
                        <p className="text-2xl font-bold text-teal-800 mt-1 tabular-nums">
                            {demoCount}
                        </p>
                    </div>
                    <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                            Certificaten
                        </p>
                        <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                            {certificates.length}
                        </p>
                    </div>
                </div>

                {schemaNeedsSync && (
                    <div
                        role="alert"
                        className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-xs text-amber-950 space-y-1"
                    >
                        <p className="font-bold">Database-schema nog niet bijgewerkt</p>
                        <p className="leading-relaxed">
                            Voer eenmalig{' '}
                            <code className="font-mono bg-amber-100 px-1.5 py-0.5 rounded">
                                npx prisma db push
                            </code>{' '}
                            uit tegen je Neon-database om de nieuwe velden voor Live Demo&apos;s en Hero/Contact-teksten op te kunnen slaan.
                        </p>
                    </div>
                )}
            </div>

            {/* 01 · Teksten & Content */}
            <section id="admin-content" className="scroll-mt-24 space-y-4">
                <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
                        01 / Content
                    </p>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900 mt-0.5">
                        Hero &amp; Contact beschrijvingen
                    </h2>
                </div>
                <SiteContentForm initialContent={siteContent} />
            </section>

            {/* 02 · Projecten & Live Demo's */}
            <section id="admin-projects" className="scroll-mt-24 space-y-4">
                <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
                        02 / Portfolio &amp; Sandbox
                    </p>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900 mt-0.5">
                        Projecten &amp; Live Demo&apos;s
                    </h2>
                </div>
                <ProjectManager projects={projects} />
            </section>

            {/* 03 · Certificaten */}
            <section id="admin-certificates" className="scroll-mt-24 space-y-4">
                <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
                        03 / Certificeringen
                    </p>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900 mt-0.5">
                        Certificaten
                    </h2>
                </div>
                <CertificateForm />
                <CertificateList certificates={certificates} />
            </section>
        </div>
    )
}