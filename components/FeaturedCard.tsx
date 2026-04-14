import type { NewsItem } from '@/lib/news'

interface FeaturedCardProps {
  item: NewsItem
}

export default function FeaturedCard({ item }: FeaturedCardProps) {
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: item.headline,
    description: item.summary,
    url: item.source_url,
    datePublished: item.published_date,
    publisher: { '@type': 'Organization', name: item.source },
    articleSection: item.tag,
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <article
        className="card--featured animate-on-scroll"
        aria-label={`Featured: ${item.headline}`}
      >
        <div className="card__tag-row">
          <span className="card__story-tag">{item.tag}</span>
        </div>

        <h2 className="card__headline">{item.headline}</h2>

        <p className="card__summary">{item.summary}</p>

        <div className="card__foot">
          <div className="card__meta">
            <span className="card__source">{item.source}</span>
            <span className="card__dot" aria-hidden="true">&middot;</span>
            <time className="card__date">{item.published_date}</time>
          </div>
          <a
            className="card__link"
            href={item.source_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Read full story: ${item.headline}`}
          >
            Read story &rarr;
          </a>
        </div>
      </article>
    </>
  )
}
