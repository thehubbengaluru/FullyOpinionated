import newsData from '@/data/news.json'

export type SectionKey = 'work' | 'education' | 'connection'

export interface NewsItem {
  id: string
  section: SectionKey
  headline: string
  source: string
  source_url: string
  published_date: string
  summary: string
  is_featured: boolean
  tag: string
}

export interface NewsData {
  work: NewsItem[]
  education: NewsItem[]
  connection: NewsItem[]
}

export function getNewsData(): NewsData {
  return newsData as NewsData
}
