import { fetchAllNews } from '@/lib/fetchNews'
import Masthead from '@/components/Masthead'
import NewsSection from '@/components/NewsSection'
import Footer from '@/components/Footer'
import ScrollObserver from '@/components/ScrollObserver'

// Revalidate the page every 12 hours (matches fetchNews ISR interval)
export const revalidate = 60 * 60 * 24 // daily refresh

export default async function HomePage() {
  const data = await fetchAllNews()

  return (
    <>
      <Masthead />
      <main id="main">
        <NewsSection
          id="work"
          title="Future of Work"
          note="How labour, output, and identity are being renegotiated."
          tagVariant="work"
          items={data.work}
        />
        <div className="section-divider" aria-hidden="true" />
        <NewsSection
          id="education"
          title="Future of Education"
          note="How learning is being rebuilt from first principles."
          tagVariant="education"
          items={data.education}
        />
        <div className="section-divider" aria-hidden="true" />
        <NewsSection
          id="connection"
          title="Future of Human Connection"
          note="How people are finding, forming, and keeping each other."
          tagVariant="connection"
          items={data.connection}
        />
      </main>
      <Footer />
      <ScrollObserver />
    </>
  )
}
