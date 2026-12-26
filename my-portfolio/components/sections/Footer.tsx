export default function Footer() {
    const year = new Date().getFullYear()

    return (
        <footer className="border-t border-slate-200/80 bg-white">
            <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
                <div className="flex items-center gap-3">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 font-mono text-xs font-semibold text-white">
                        TG
                    </span>
                    <span>
                        © {year} Tyron Gysbertha. Alle rechten voorbehouden.
                    </span>
                </div>

                <div className="flex items-center gap-6">
                    <a
                        href="#about"
                        className="hover:text-slate-900 transition-colors"
                    >
                        Expertise
                    </a>
                    <a
                        href="#projects"
                        className="hover:text-slate-900 transition-colors"
                    >
                        Projecten
                    </a>
                    <a
                        href="#certificates"
                        className="hover:text-slate-900 transition-colors"
                    >
                        Certificaten
                    </a>
                    <a
                        href="#contact"
                        className="hover:text-slate-900 transition-colors"
                    >
                        Contact
                    </a>
                </div>
            </div>
        </footer>
    )
}
