'use client'

import { useState, type ReactNode } from 'react'
import Image from 'next/image'

type FlipCardData = {
    index: string
    category: string
    title: string
    subtitle: string
    tags: string[]
    backTitle: string
    backDescription: string
    backPoints: string[]
    offsetTop?: boolean
    icon?: ReactNode
    avatarSrc?: string
}

function CardIcons() {
    return {
        strategy: (
            <svg className="w-9 h-9 text-teal-800" fill="none" stroke="currentColor" strokeWidth={1.65} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7.5 3v6c0 4.6-3.1 8.4-7.5 9.75C7.6 20.4 4.5 16.6 4.5 12V6L12 3z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.25 12.25l2 2 4-4.25" />
            </svg>
        ),
        genai: (
            <svg className="w-9 h-9 text-teal-800" fill="none" stroke="currentColor" strokeWidth={1.65} viewBox="0 0 24 24">
                <circle cx="6" cy="6" r="2.25" />
                <circle cx="18" cy="6" r="2.25" />
                <circle cx="12" cy="18" r="2.25" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.1 6.9l2.9 9.1M15.9 6.9L13 16M8.25 6h7.5" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.25v2.5M10.75 10.5h2.5" />
            </svg>
        ),
        engineering: (
            <svg className="w-9 h-9 text-teal-800" fill="none" stroke="currentColor" strokeWidth={1.65} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 8.5L4.5 12l4 3.5M15.5 8.5l4 3.5-4 3.5M13.5 5.5l-3 13" />
            </svg>
        ),
        api: (
            <svg className="w-9 h-9 text-teal-800" fill="none" stroke="currentColor" strokeWidth={1.65} viewBox="0 0 24 24">
                <rect x="3.5" y="4.5" width="7" height="6" rx="1.5" />
                <rect x="13.5" y="13.5" width="7" height="6" rx="1.5" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 7.5h4.5a2 2 0 012 2v4M13.5 16.5H9a2 2 0 01-2-2v-4" />
            </svg>
        ),
        cicd: (
            <svg className="w-9 h-9 text-teal-800" fill="none" stroke="currentColor" strokeWidth={1.65} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12a7.5 7.5 0 0112.9-5.2L19.5 9M19.5 4.5V9H15" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12a7.5 7.5 0 01-12.9 5.2L4.5 15M4.5 19.5V15H9" />
            </svg>
        ),
        quality: (
            <svg className="w-9 h-9 text-teal-800" fill="none" stroke="currentColor" strokeWidth={1.65} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.5 4.5h11l3 5.25L12 20.5 3.5 9.75l3-5.25z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 9.75h17M12 20.5l-3.25-10.75L12 4.5l3.25 5.25L12 20.5z" />
            </svg>
        ),
        team: (
            <svg className="w-9 h-9 text-teal-800" fill="none" stroke="currentColor" strokeWidth={1.65} viewBox="0 0 24 24">
                <circle cx="9" cy="8.5" r="2.75" />
                <circle cx="16.5" cy="9.5" r="2.25" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 18.5c.6-2.9 2.75-4.5 5.25-4.5s4.65 1.6 5.25 4.5" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.75 14.5c2.25.25 4.1 1.65 4.75 4" />
            </svg>
        ),
    }
}

const icons = CardIcons()

const cards: FlipCardData[] = [
    {
        index: '01',
        category: 'Strategy',
        title: 'TMAP & Test Strategy',
        subtitle: 'Test Automation Strategy & SDLC',
        tags: ['TMAP Next', 'Test Strategy', 'TD-SDLC'],
        icon: icons.strategy,
        backTitle: 'TMAP & Test Strategy',
        backDescription:
            'Professioneel gecertificeerd in TMAP Next met focus op een duurzame teststrategie verweven door de gehele software lifecycle.',
        backPoints: [
            'Test Automation Strategy & architectuur',
            'Test-Driven Software Development Life Cycle',
            'Risico-gebaseerd testen & testontwerp',
            'Agile, DevOps, SCRUM & SAFe Framework',
            'Kwaliteitsborging van ontwerp tot release',
        ],
        offsetTop: false,
    },
    {
        index: '02',
        category: 'AI & Agents',
        title: 'GenAI & Agentic Testing',
        subtitle: 'Vooruitstrevende mindset in AI',
        tags: ['GenAI', 'LangGraph', 'Copilot SDK'],
        icon: icons.genai,
        backTitle: 'GenAI & Agentic Workflows',
        backDescription:
            'Continue focus op nieuwe technologieën en kwalitatieve toepassingen van GenAI en autonome agents in development en testing.',
        backPoints: [
            'GenAI voor software & quality engineering',
            'Agentic Test Frameworks ontwerpen',
            'LangGraph multi-step agent workflows',
            'GitHub Copilot (CLI en SDK)',
            'Early adopter & innovatieve oplossingen',
        ],
        offsetTop: true,
    },
    {
        index: '03',
        category: 'Engineering',
        title: 'Technisch & Ervaren',
        subtitle: 'Full-stack dev & test automation',
        tags: ['.NET / C#', 'Java', 'Python'],
        icon: icons.engineering,
        backTitle: 'Ervaring & Expertise',
        backDescription:
            'Jarenlange ervaring in softwareontwikkeling en schaalbare test-automatisering voor moderne web- en microservice-architecturen.',
        backPoints: [
            '.NET & C# (ASP.NET) ontwikkeling',
            'Java (Spring) & Python ontwikkeling',
            'Schaalbare test automation frameworks',
            'Microservices & moderne webtechnologie',
            'Performance testing (Gatling, JMeter)',
        ],
        offsetTop: false,
    },
    {
        index: '04',
        category: 'API & Tooling',
        title: 'API & Contract Testing',
        subtitle: 'Flexibel in moderne test-tooling',
        tags: ['REST', 'GraphQL', 'Bruno'],
        icon: icons.api,
        backTitle: 'API, Contracts & Tooling',
        backDescription:
            'Brede ervaring met API-validatie, service-contracten en diverse tooling om betrouwbare ketens en UI-flows te waarborgen.',
        backPoints: [
            'API testing voor REST & GraphQL',
            'Contract Testing tussen services',
            'Bruno, Postman & SoapUI',
            'Playwright, Selenium & Robot Framework',
            'Betrouwbare integratie- en ketentests',
        ],
        offsetTop: true,
    },
    {
        index: '05',
        category: 'DevOps',
        title: 'CI/CD & Cloud Native',
        subtitle: 'Pipelines, containers & delivery',
        tags: ['Azure DevOps', 'GitLab', 'Docker / K8s'],
        icon: icons.cicd,
        backTitle: 'CI/CD & Platform Engineering',
        backDescription:
            'Geautomatiseerde quality gates en reproduceerbare testomgevingen direct geïntegreerd in moderne delivery-pipelines.',
        backPoints: [
            'CI/CD pipelines & automated quality gates',
            'Azure DevOps & GitLab CI/CD',
            'Docker & Kubernetes omgevingen',
            'Snelle feedbackloops voor teams',
            'Schaalbare & stabiele test-uitvoering',
        ],
        offsetTop: false,
    },
    {
        index: '06',
        category: 'Quality',
        title: 'Quality Above All',
        subtitle: 'Duurzame softwarekwaliteit',
        tags: ['Code Quality', 'Security', 'Performance'],
        icon: icons.quality,
        backTitle: 'Kwaliteit Voorop',
        backDescription:
            'Gedreven door het leveren van hoogwaardige software via grondige testing, code reviews en continue verbetering.',
        backPoints: [
            'Code quality standards & code reviews',
            'Sustainable automated testing',
            'Performance optimization',
            'Security best practices',
            'Continuous improvement',
        ],
        offsetTop: true,
    },
    {
        index: '07',
        category: 'Mindset',
        title: 'Teamplayer & Creatief',
        subtitle: 'Verbindend & oplossingsgericht',
        tags: ['Teamwork', 'Creative', 'Agile'],
        icon: icons.team,
        backTitle: 'Samenwerking & Creativiteit',
        backDescription:
            'Ik werk graag samen over disciplines heen en denk creatief mee om complexe technische uitdagingen pragmatisch op te lossen.',
        backPoints: [
            'Creatieve & innovatieve probleemoplossing',
            'Sterke samenwerking & communicatie',
            'Kennisdeling & teamcoaching',
            'Constructieve conflict resolution',
            'Hoog aanpassingsvermogen',
        ],
        offsetTop: false,
    },
    {
        index: '08',
        category: 'Personal',
        title: 'Over mij',
        subtitle: 'De mens achter de code',
        tags: ['Foodie', 'Reizen', 'Anime'],
        avatarSrc: '/flipcards/avatar.png',
        backTitle: 'Even voorstellen',
        backDescription:
            "Ik ben een enorme foodie en altijd op zoek naar nieuwe eetervaringen! Ook hou ik van reizen — mijn doel is zoveel mogelijk landen te zien. Thuis kijk ik graag anime, lees ik diverse manga's en zwem ik heel graag!",
        backPoints: [
            'Foodie & nieuwe keukens ontdekken',
            'Reizen & nieuwe culturen verkennen',
            'Anime & manga',
            'Zwemmen',
        ],
        offsetTop: true,
    },
]

function FlipCard({
    index,
    category,
    title,
    subtitle,
    tags,
    icon,
    avatarSrc,
    backTitle,
    backDescription,
    backPoints,
    offsetTop = false,
}: FlipCardData) {
    const [flipped, setFlipped] = useState(false)

    function toggleFlip() {
        setFlipped((prev) => !prev)
    }

    return (
        <div
            role="button"
            tabIndex={0}
            aria-pressed={flipped}
            aria-label={`${title} — klik of druk op Enter om de kaart om te draaien`}
            data-flipped={flipped}
            onClick={toggleFlip}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toggleFlip()
                }
            }}
            className={`flip-card group ${offsetTop ? 'lg:mt-10' : ''}`}
        >
            <div className="flip-card-inner">
                {/* Front */}
                <div className="flip-card-front p-6 flex flex-col justify-between text-left">
                    {/* Top meta */}
                    <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-teal-700">
                            {index}
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
                            {category}
                        </span>
                    </div>

                    {/* Visual emblem */}
                    <div className="my-5 flex flex-col items-center text-center">
                        {avatarSrc ? (
                            <div className="relative h-24 w-24 rounded-full overflow-hidden ring-2 ring-slate-200/90 bg-slate-100 mb-5 shadow-sm">
                                <Image
                                    src={avatarSrc}
                                    alt={title}
                                    fill
                                    sizes="96px"
                                    className="object-cover"
                                />
                            </div>
                        ) : (
                            <div className="h-20 w-20 rounded-2xl bg-teal-700/[0.07] border border-teal-800/10 flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-105">
                                {icon}
                            </div>
                        )}

                        <h3 className="text-lg font-bold tracking-tight text-slate-900 leading-snug">
                            {title}
                        </h3>
                        <p className="text-sm text-slate-500 mt-1.5 leading-snug">
                            {subtitle}
                        </p>
                    </div>

                    {/* Bottom tags & flip cue */}
                    <div>
                        <div className="flex flex-wrap justify-center gap-1.5 mb-4">
                            {tags.map((tag) => (
                                <span
                                    key={tag}
                                    className="font-mono text-[11px] font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-400 group-hover:text-teal-700 transition-colors">
                            <span>Details bekijken</span>
                            <svg
                                className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.8}
                                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Back */}
                <div className="flip-card-back p-5 sm:p-6 flex flex-col justify-between text-left overflow-y-auto">
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <span className="font-mono text-[11px] font-semibold text-teal-300">
                                {index} · {category.toUpperCase()}
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                                ↻
                            </span>
                        </div>

                        <h3 className="text-[17px] font-bold tracking-tight text-white mb-2 leading-snug">
                            {backTitle}
                        </h3>
                        <p className="text-[12.5px] text-slate-300 leading-relaxed mb-4">
                            {backDescription}
                        </p>

                        <ul className="space-y-2">
                            {backPoints.map((point) => (
                                <li
                                    key={point}
                                    className="flex items-start gap-2 text-[12.5px] text-slate-100 leading-snug"
                                >
                                    <svg
                                        className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2.2}
                                            d="M5 13l4 4L19 7"
                                        />
                                    </svg>
                                    <span>{point}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="pt-3 mt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span>{flipped ? 'Vastgezet — klik om te sluiten' : 'Klik om vast te zetten'}</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function AboutMe() {
    return (
        <section id="about" className="py-24 bg-slate-50">
            <div className="max-w-6xl mx-auto px-6">
                {/* Section header */}
                <div className="max-w-2xl mb-14">
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-teal-700 mb-3">
                        01 / Expertise &amp; Profiel
                    </p>
                    <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-slate-900 mb-4">
                        Waar ik waarde toevoeg
                    </h2>
                    <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
                        Van teststrategie en agentic test-automatisering met GenAI tot API-contracten en CI/CD. Beweeg over een kaart of klik om de details te bekijken.
                    </p>
                </div>

                {/* Staggered flipcard grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7 items-start lg:pb-10">
                    {cards.map((card) => (
                        <FlipCard key={card.index} {...card} />
                    ))}
                </div>
            </div>
        </section>
    )
}