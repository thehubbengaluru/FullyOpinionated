import type { NewsItem } from '@/lib/news'

interface SecondaryCardProps {
  item: NewsItem
  staggerIndex: number
}

export default function SecondaryCard({ item, staggerIndex }: SecondaryCardProps) {
  return (
    <a
      href={item.source_url}
      target="_blank"
      rel="noopener noreferrer"
      className="card--secondary animate-on-scroll"
      style={{ '--stagger-index': staggerIndex } as React.CSSProperties}
      aria-label={`${item.headline} — ${item.source}`}
    >
      <div className="card__tag-row">
        <span className="card__story-tag">{item.tag}</span>
      </div>
      <h3 className="card__headline">{item.headline}</h3>
      <p className="card__summary">{item.summary}</p>
      <div className="card__meta">
        <span className="card__source">{item.source}</span>
        <span className="card__dot" aria-hidden="true">&middot;</span>
        <time className="card__date">{item.published_date}</time>
      </div>
    </a>
  )
}
