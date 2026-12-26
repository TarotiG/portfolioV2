import Navbar from '@/components/sections/Navbar'
import Hero from '@/components/sections/Hero'
import AboutMe from '@/components/sections/AboutMe'
import Projects from '@/components/sections/Projects'
import Certificates from '@/components/sections/Certificates'
import Contact from '@/components/sections/Contact'
import Footer from '@/components/sections/Footer'
import { prisma } from '@/lib/prisma'
import type { Certificate, Project, Technology } from '@prisma/client'

type ProjectWithTechnologies = Project & {
    technologies: Technology[]
}

export default async function Home() {
    let projects: ProjectWithTechnologies[] = []
    let certificates: Certificate[] = []

    if (process.env.DATABASE_URL) {
        ;[projects, certificates] = await Promise.all([
            prisma.project.findMany({
                include: { technologies: true },
                orderBy: { createdAt: 'desc' },
            }),
            prisma.certificate.findMany({
                orderBy: { issueDate: 'desc' },
            }),
        ])
    }

    return (
        <>
            <Navbar />
            <main>
                <Hero />
                <AboutMe />
                <Projects projects={projects} />
                <Certificates certificates={certificates} />
                <Contact />
            </main>
            <Footer />
        </>
    )
}