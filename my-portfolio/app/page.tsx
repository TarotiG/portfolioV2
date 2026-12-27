import PortfolioWorkspace from '@/components/sections/PortfolioWorkspace'
import { getPortfolioData } from '@/lib/portfolio-data'

export default async function Home() {
    const { projects, certificates, siteContent } = await getPortfolioData()

    return (
        <PortfolioWorkspace
            projects={projects}
            certificates={certificates}
            siteContent={siteContent}
        />
    )
}