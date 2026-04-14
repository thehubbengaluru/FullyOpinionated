/**
 * Currents API integration for FullyOpinionated.
 *
 * Docs: https://currentsapi.services/en/docs/
 * Auth: Authorization header with API key
 * ISR:  Revalidates every 12 hours via Next.js fetch cache
 * Fallback: On any error, returns curated static data from data/news.json
 */

import type { NewsItem, NewsData, SectionKey } from './news'
import staticNews from '@/data/news.json'

// ---------------------------------------------------------------------------
// Currents API types
// ---------------------------------------------------------------------------

interface CurrentsArticle {
  id: string
  title: string
  description: string
  url: string
  author: string | null
  image: string | null
  language: string
  category: string[]
  published: string
}

interface CurrentsResponse {
  status: string
  news: CurrentsArticle[]
  page: number
}

// ---------------------------------------------------------------------------
// Per-section search configuration
// ---------------------------------------------------------------------------

/**
 * `keywords` – standard term search (AND logic on space-separated words).
 *
 * NOTE: The Currents API category taxonomy is unreliable (finance articles get
 * tagged as "education", etc.), so we use keyword-only queries verified against
 * the live API.
 */
const SECTION_CONFIG: Record<SectionKey, { keywords: string }> = {
  work: {
    keywords: 'AI workplace automation remote work',
  },
  education: {
    keywords: 'online learning AI university education',
  },
  connection: {
    keywords: 'loneliness community social friends',
  },
}

/**
 * Maps Currents API categories to editorial tag labels per section.
 * First match wins; falls back to section default.
 */
const TAG_MAP: Record<SectionKey, Record<string, string>> = {
  work: {
    labour:                     'AI & Labour',
    economy_business_finance:   'Gig Economy',
    science_technology:         'AI & Labour',
    politics_government:        'Labour Policy',
    general:                    'Future of Work',
    _default:                   'Future of Work',
  },
  education: {
    education:         'Learning Futures',
    science_technology:'AI Tutors',
    society:           'Credential Collapse',
    general:           'Future of Education',
    _default:          'Future of Education',
  },
  connection: {
    society:           'Social Fabric',
    human_interest:    'Loneliness Epidemic',
    lifestyle_leisure: 'Third Spaces',
    general:           'Future of Connection',
    _default:          'Future of Connection',
  },
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Extracts a readable publication name from a URL.
 * e.g. "https://www.mit-technology-review.com/..." → "MIT Technology Review"
 */
function extractSourceName(url: string): string {
  try {
    const hostname = new URL(url).hostname
      .replace(/^www\./, '')          // strip www.
      .split('.')[0]                  // take just the domain name part
      .replace(/-/g, ' ')             // hyphens to spaces

    // Title-case each word
    return hostname
      .split(' ')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
  } catch {
    return 'Unknown Source'
  }
}

/**
 * Formats an ISO 8601 timestamp to "Apr 10, 2026".
 */
function formatDate(published: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day:   'numeric',
      year:  'numeric',
    }).format(new Date(published))
  } catch {
    return published
  }
}

/**
 * Picks the best editorial tag label from a list of Currents categories.
 */
function pickTag(categories: string[], section: SectionKey): string {
  const map = TAG_MAP[section]
  for (const cat of categories) {
    if (map[cat]) return map[cat]
  }
  return map._default
}

// ---------------------------------------------------------------------------
// Core fetch function
// ---------------------------------------------------------------------------

const BASE = 'https://api.currentsapi.services'
const REVALIDATE_SECONDS = 60 * 60 * 24 // 24 hours — daily refresh

async function fetchSection(section: SectionKey): Promise<NewsItem[]> {
  const apiKey = process.env.CURRENTS_API_KEY
  if (!apiKey) throw new Error('CURRENTS_API_KEY is not set')

  const { keywords } = SECTION_CONFIG[section]

  const params = new URLSearchParams({
    keywords,
    language:  'en',
    page_size: '10',
  })

  const endpoint = `${BASE}/v1/search?${params.toString()}`

  const res = await fetch(endpoint, {
    headers: { Authorization: apiKey },
    next:    { revalidate: REVALIDATE_SECONDS },
  })

  if (!res.ok) {
    throw new Error(
      `Currents API ${res.status} for section "${section}": ${await res.text()}`
    )
  }

  const data: CurrentsResponse = await res.json()

  if (data.status !== 'ok' || !Array.isArray(data.news) || data.news.length === 0) {
    throw new Error(`Empty or error response for section "${section}"`)
  }

  // Only keep articles that have a meaningful description (≥ 40 chars)
  const valid = data.news.filter(
    a => typeof a.description === 'string' && a.description.trim().length >= 40
  )

  if (valid.length === 0) {
    throw new Error(`No valid articles returned for section "${section}"`)
  }

  // Take up to 6; first becomes the featured story (1 featured + 3 row + 2 bottom)
  return valid.slice(0, 6).map(
    (article, index): NewsItem => ({
      id:            article.id,
      section,
      headline:      article.title,
      source:        extractSourceName(article.url),
      source_url:    article.url,
      published_date:formatDate(article.published),
      summary:       article.description,
      is_featured:   index === 0,
      tag:           pickTag(article.category, section),
    })
  )
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Fetches live news for all three sections in parallel.
 * Any section that fails falls back silently to the curated static data.
 */
export async function fetchAllNews(): Promise<NewsData> {
  const fallback = staticNews as NewsData

  const [workResult, eduResult, connResult] = await Promise.allSettled([
    fetchSection('work'),
    fetchSection('education'),
    fetchSection('connection'),
  ])

  // Log any failures in server logs without crashing the page
  for (const [label, result] of [
    ['work', workResult],
    ['education', eduResult],
    ['connection', connResult],
  ] as const) {
    if (result.status === 'rejected') {
      console.error(`[FullyOpinionated] fetchSection("${label}") failed:`, result.reason)
    }
  }

  return {
    work:       workResult.status       === 'fulfilled' ? workResult.value       : fallback.work,
    education:  eduResult.status        === 'fulfilled' ? eduResult.value        : fallback.education,
    connection: connResult.status       === 'fulfilled' ? connResult.value       : fallback.connection,
  }
}
