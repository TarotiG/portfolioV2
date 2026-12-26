import Image from 'next/image'

const pillars = [
    { index: '01', title: 'Test Strategy & SDLC' },
    { index: '02', title: 'GenAI & Agentic Testing' },
    { index: '03', title: 'API & Contract Testing' },
    { index: '04', title: 'CI/CD & Cloud Native' },
]

export default function Hero() {
    return (
        <section
            id="top"
            className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50/70 to-slate-50 border-b border-slate-200/70 pt-28 pb-20 lg:pt-36 lg:pb-24"
        >
            <div className="max-w-6xl mx-auto px-6">
                <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
                    {/* Left column: Value proposition */}
                    <div className="lg:col-span-7 text-left">
                        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-teal-700 mb-4">
                            Test Automation Engineer &amp; Developer
                        </p>

                        <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-[-0.03em] leading-[1.08] text-slate-900 mb-6">
                            Hi, ik ben Tyron Gysbertha.
                        </h1>

                        <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl mb-9">
                            Ik help teams schaalbare, kwalitatieve software te leveren — door{' '}
                            <span className="text-slate-900 font-medium">
                                Test Automation Strategy
                            </span>{' '}
                            en een Test-Driven SDLC te combineren met{' '}
                            <span className="text-slate-900 font-medium">
                                GenAI &amp; Agentic Test Frameworks
                            </span>
                            , API &amp; Contract Testing en moderne CI/CD-pipelines.
                        </p>

                        <div className="flex flex-wrap items-center gap-3.5">
                            <a
                                href="#about"
                                className="inline-flex items-center gap-2 rounded-xl bg-[#0F2236] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#17324e] transition-all duration-200 hover:-translate-y-0.5"
                            >
                                Ontdek mijn expertise
                                <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 9l-7 7-7-7"
                                    />
                                </svg>
                            </a>
                            <a
                                href="#contact"
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 hover:border-slate-400 hover:bg-slate-50 transition-all duration-200"
                            >
                                Neem contact op
                            </a>
                        </div>
                    </div>

                    {/* Right column: Editorial profile card */}
                    <div className="lg:col-span-5">
                        <div className="rounded-2xl bg-white border border-slate-200/80 p-6 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_18px_38px_-18px_rgba(15,23,42,0.14)]">
                            <div className="flex items-center gap-5 pb-6 border-b border-slate-100">
                                <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-full overflow-hidden ring-1 ring-slate-200 bg-slate-100">
                                    <Image
                                        src="/flipcards/avatar.png"
                                        alt="Portret van Tyron Gysbertha"
                                        fill
                                        sizes="96px"
                                        priority
                                        className="object-cover"
                                    />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold tracking-tight text-slate-900">
                                        Tyron Gysbertha
                                    </h2>
                                    <p className="text-sm text-slate-600 mt-0.5">
                                        Quality &amp; Test Automation Engineer
                                    </p>
                                    <p className="font-mono text-xs text-teal-700 mt-2">
                                        TMAP Next Gecertificeerd
                                    </p>
                                </div>
                            </div>

                            <dl className="divide-y divide-slate-100 text-sm pt-2">
                                <div className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                                    <dt className="text-slate-500 shrink-0">AI &amp; Agents</dt>
                                    <dd className="font-medium text-slate-900 sm:text-right">
                                        GenAI · LangGraph · Copilot SDK
                                    </dd>
                                </div>
                                <div className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                                    <dt className="text-slate-500 shrink-0">API &amp; Kwaliteit</dt>
                                    <dd className="font-medium text-slate-900 sm:text-right">
                                        REST · GraphQL · Bruno · Contracts
                                    </dd>
                                </div>
                                <div className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                                    <dt className="text-slate-500 shrink-0">Platform &amp; CI/CD</dt>
                                    <dd className="font-medium text-slate-900 sm:text-right">
                                        Azure DevOps · GitLab · K8s
                                    </dd>
                                </div>
                                <div className="pt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                                    <dt className="text-slate-500 shrink-0">Engineering</dt>
                                    <dd className="font-medium text-slate-900 sm:text-right">
                                        .NET · Java · Python · Playwright
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </div>

                {/* Core expertise strip */}
                <div className="mt-14 pt-8 border-t border-slate-200/80 grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {pillars.map((pillar) => (
                        <div key={pillar.index} className="flex items-baseline gap-3">
                            <span className="font-mono text-xs font-semibold text-teal-700">
                                {pillar.index}
                            </span>
                            <span className="text-sm font-semibold text-slate-800 tracking-tight">
                                {pillar.title}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}