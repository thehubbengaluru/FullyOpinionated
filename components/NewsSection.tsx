import type { NewsItem, SectionKey } from '@/lib/news'
import FeaturedCard from './FeaturedCard'
import SecondaryCard from './SecondaryCard'

type TagVariant = SectionKey

const eyebrowLabel: Record<TagVariant, string> = {
  work:       'Future of Work',
  education:  'Future of Education',
  connection: 'Future of Connection',
}

interface NewsSectionProps {
  id: string
  title: string
  note: string
  tagVariant: TagVariant
  items: NewsItem[]
}

export default function NewsSection({ id, title, note, tagVariant, items }: NewsSectionProps) {
  const featured  = items.find(item => item.is_featured)
  const secondary = items.filter(item => !item.is_featured)

  const shortVariant = tagVariant === 'education' ? 'edu' : tagVariant === 'connection' ? 'conn' : 'work'

  return (
    <section id={id} className="news-section" aria-labelledby={`${id}-heading`}>
      <div className="wrapper">

        {/* Section header */}
        <header className={`section-header animate-on-scroll section-header--${shortVariant}`}>
          <p className="section-header__eyebrow">{eyebrowLabel[tagVariant]}</p>
          <h2 className="section-header__title" id={`${id}-heading`}>{title}</h2>
          <p className="section-header__note">{note}</p>
          <div className="section-header__rule" aria-hidden="true" />
        </header>

        {/* Editorial card stack */}
        <div className="section-cards">

          {/* Featured — full width */}
          {featured && (
            <FeaturedCard item={featured} />
          )}

          {/* 2×2 grid — 4 secondary cards */}
          {secondary.length > 0 && (
            <div className="cards-row cards-row--2" aria-label={`${title} stories`}>
              {secondary.map((item, i) => (
                <SecondaryCard key={item.id} item={item} staggerIndex={i + 1} />
              ))}
            </div>
          )}

        </div>
      </div>
    </section>
  )
}
