import { DEFAULT_SITE_CONTENT } from '@/lib/site-defaults'

type Props = {
    description?: string
}

export default function Contact({ description }: Props) {
    const contactText =
        description?.trim() || DEFAULT_SITE_CONTENT.contactDescription

    return (
        <section id="contact" className="py-24 bg-white border-t border-slate-200/70 scroll-mt-16">
            <div className="max-w-5xl mx-auto px-6">
                <div className="rounded-3xl bg-gradient-to-br from-[#152e47] via-[#0f2236] to-[#0b1929] px-8 py-14 sm:px-14 sm:py-16 text-white shadow-[0_24px_50px_-24px_rgba(15,34,54,0.55)] border border-white/10">
                    <div className="grid md:grid-cols-12 gap-10 items-center">
                        <div className="md:col-span-7">
                            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-teal-300 mb-3">
                                04 / Contact
                            </p>
                            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-white mb-4">
                                Laten we samenwerken
                            </h2>
                            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-xl whitespace-pre-line">
                                {contactText}
                            </p>
                        </div>

                        <div className="md:col-span-5 flex flex-col sm:flex-row md:flex-col gap-3.5 md:items-end">
                            <a
                                href="mailto:tyronlsg@gmail.com"
                                className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 w-full sm:w-auto md:w-64"
                            >
                                <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                    />
                                </svg>
                                Stuur een e-mail
                            </a>

                            <div className="flex items-center gap-3 w-full sm:w-auto md:w-64">
                                <a
                                    href="https://www.linkedin.com/in/tyron-gysbertha-bb623a177/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-3 text-sm font-medium text-slate-100 transition-colors"
                                >
                                    <svg
                                        className="w-4 h-4"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M19 3a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14m-.5 15.5v-5.3a3.26 3.26 0 00-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 011.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 001.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 00-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                                    </svg>
                                    LinkedIn
                                </a>
                                <a
                                    href="https://github.com/TarotiG"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-3 text-sm font-medium text-slate-100 transition-colors"
                                >
                                    <svg
                                        className="w-4 h-4"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            clipRule="evenodd"
                                            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                                        />
                                    </svg>
                                    GitHub
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}