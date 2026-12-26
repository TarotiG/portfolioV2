'use client'

import { useEffect, useState } from 'react'

const navLinks = [
    { href: '#about', id: 'about', label: 'Expertise' },
    { href: '#projects', id: 'projects', label: 'Projecten' },
    { href: '#certificates', id: 'certificates', label: 'Certificaten' },
]

export default function Navbar() {
    const [active, setActive] = useState('')
    const [scrolled, setScrolled] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 12)
        }
        handleScroll()
        window.addEventListener('scroll', handleScroll, { passive: true })

        const sections = ['about', 'projects', 'certificates', 'contact']
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActive(entry.target.id)
                    }
                })
            },
            { rootMargin: '-30% 0px -55% 0px', threshold: 0 }
        )

        sections.forEach((id) => {
            const el = document.getElementById(id)
            if (el) observer.observe(el)
        })

        return () => {
            window.removeEventListener('scroll', handleScroll)
            observer.disconnect()
        }
    }, [])

    return (
        <header
            className={`fixed top-0 inset-x-0 z-50 transition-all duration-200 ${
                scrolled
                    ? 'bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_12px_rgba(15,23,42,0.05)]'
                    : 'bg-white/75 backdrop-blur-sm border-b border-transparent'
            }`}
        >
            <nav
                aria-label="Hoofdnavigatie"
                className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between"
            >
                <a
                    href="#top"
                    className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/40 rounded-lg"
                >
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F2236] font-mono text-xs font-semibold tracking-tight text-white transition-transform duration-200 group-hover:scale-[1.03]">
                        TG
                    </span>
                    <div className="flex flex-col">
                        <span className="text-sm font-bold tracking-tight text-slate-900 leading-tight">
                            Tyron Gysbertha
                        </span>
                        <span className="hidden sm:block text-[11px] font-medium text-slate-500 leading-tight">
                            Test Automation &amp; Software Engineering
                        </span>
                    </div>
                </a>

                {/* Desktop links */}
                <div className="hidden md:flex items-center gap-1">
                    {navLinks.map((link) => {
                        const isActive = active === link.id
                        return (
                            <a
                                key={link.href}
                                href={link.href}
                                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                                    isActive
                                        ? 'text-teal-800 bg-teal-700/[0.08]'
                                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                                }`}
                            >
                                {link.label}
                            </a>
                        )
                    })}
                    <a
                        href="#contact"
                        className={`ml-3 inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
                            active === 'contact'
                                ? 'bg-teal-700 text-white shadow-sm'
                                : 'bg-[#0F2236] text-white hover:bg-[#17324e] shadow-sm'
                        }`}
                    >
                        Contact
                    </a>
                </div>

                {/* Mobile menu button */}
                <button
                    type="button"
                    aria-label={mobileOpen ? 'Sluit menu' : 'Open menu'}
                    aria-expanded={mobileOpen}
                    onClick={() => setMobileOpen((prev) => !prev)}
                    className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
                >
                    {mobileOpen ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
                        </svg>
                    )}
                </button>
            </nav>

            {/* Mobile dropdown */}
            {mobileOpen && (
                <div className="md:hidden border-t border-slate-200/80 bg-white/95 backdrop-blur-md px-6 py-4 space-y-1 shadow-lg">
                    {navLinks.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            onClick={() => setMobileOpen(false)}
                            className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                active === link.id
                                    ? 'text-teal-800 bg-teal-700/[0.08]'
                                    : 'text-slate-700 hover:bg-slate-100'
                            }`}
                        >
                            {link.label}
                        </a>
                    ))}
                    <a
                        href="#contact"
                        onClick={() => setMobileOpen(false)}
                        className="mt-2 block text-center rounded-lg bg-[#0F2236] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#17324e] transition-colors"
                    >
                        Contact
                    </a>
                </div>
            )}
        </header>
    )
}