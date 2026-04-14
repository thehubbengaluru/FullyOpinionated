/**
 * News pipeline for FullyOpinionated.
 *
 * Strategy per section:
 *   1. Run 3 focused Currents API queries in parallel (2-word keywords → real results)
 *   2. Merge all articles, deduplicate by URL
 *   3. Send the pool (~30–40 articles) to Claude Haiku for editorial ranking
 *   4. Return the top 5 ranked articles (index 0 = featured)
 *
 * Fallback: any step that fails silently falls back to curated static data.
 *
 * Revalidation: 24 hours (ISR via Next.js fetch cache)
 */

import Anthropic from '@anthropic-ai/sdk'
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
// Per-section query configuration
// ---------------------------------------------------------------------------

/**
 * 3 tight 2-word queries per section.
 * Short queries hit the OR-ish logic of Currents search and return real results.
 * We merge + dedupe the three pools before ranking.
 */
const SECTION_QUERIES: Record<SectionKey, string[]> = {
  work: [
    'AI workplace',
    'remote work',
    'workplace automation',
  ],
  education: [
    'online learning',
    'AI education',
    'university future',
  ],
  connection: [
    'loneliness epidemic',
    'social connection',
    'community building',
  ],
}

/**
 * Editorial focus description sent to Claude so it understands
 * what "relevant" means for each section.
 */
const SECTION_FOCUS: Record<SectionKey, string> = {
  work:
    'how AI, automation, and shifting cultural norms are reshaping labour, output, identity, and the nature of work itself',
  education:
    'how learning is being rebuilt from first principles — AI tutors, credential collapse, new models of knowledge transfer, and the future of universities',
  connection:
    'how people are finding, forming, and keeping each other — loneliness, community, third spaces, digital vs physical relationships, and social fabric',
}

/**
 * Maps Currents API categories to editorial tag labels per section.
 * First match wins; falls back to section default.
 */
const TAG_MAP: Record<SectionKey, Record<string, string>> = {
  work: {
    labour:                   'AI & Labour',
    economy_business_finance: 'Gig Economy',
    science_technology:       'AI & Labour',
    politics_government:      'Labour Policy',
    general:                  'Future of Work',
    _default:                 'Future of Work',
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

function extractSourceName(url: string): string {
  try {
    const hostname = new URL(url).hostname
      .replace(/^www\./, '')
      .split('.')[0]
      .replace(/-/g, ' ')
    return hostname
      .split(' ')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
  } catch {
    return 'Unknown Source'
  }
}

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

function pickTag(categories: string[], section: SectionKey): string {
  const map = TAG_MAP[section]
  for (const cat of categories) {
    if (map[cat]) return map[cat]
  }
  return map._default
}

function toNewsItem(article: CurrentsArticle, section: SectionKey, index: number): NewsItem {
  return {
    id:             article.id,
    section,
    headline:       article.title,
    source:         extractSourceName(article.url),
    source_url:     article.url,
    published_date: formatDate(article.published),
    summary:        article.description,
    is_featured:    index === 0,
    tag:            pickTag(article.category, section),
  }
}

// ---------------------------------------------------------------------------
// Step 1 — Single Currents API query
// ---------------------------------------------------------------------------

const BASE              = 'https://api.currentsapi.services'
const REVALIDATE_SECONDS = 60 * 60 * 24 // 24 hours — daily refresh

async function fetchQuery(keywords: string, apiKey: string): Promise<CurrentsArticle[]> {
  const params = new URLSearchParams({
    keywords,
    language:  'en',
    page_size: '20',
  })

  const res = await fetch(`${BASE}/v1/search?${params.toString()}`, {
    headers: { Authorization: apiKey },
    next:    { revalidate: REVALIDATE_SECONDS },
  })

  if (!res.ok) return [] // silently skip failed queries

  const data: CurrentsResponse = await res.json()
  if (data.status !== 'ok' || !Array.isArray(data.news)) return []

  return data.news
}

// ---------------------------------------------------------------------------
// Step 2 — Merge + deduplicate by URL, filter low-quality articles
// ---------------------------------------------------------------------------

function mergeAndDedup(batches: CurrentsArticle[][]): CurrentsArticle[] {
  const seen  = new Set<string>()
  const pool: CurrentsArticle[] = []

  for (const batch of batches) {
    for (const article of batch) {
      if (!article.url || seen.has(article.url)) continue
      if (!article.title?.trim()) continue
      if (!article.description || article.description.trim().length < 20) continue

      seen.add(article.url)
      pool.push(article)
    }
  }

  return pool
}

// ---------------------------------------------------------------------------
// Step 3 — Claude Haiku ranking: pick best 5 from the pool
// ---------------------------------------------------------------------------

async function rankWithClaude(
  pool: CurrentsArticle[],
  section: SectionKey,
): Promise<CurrentsArticle[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    console.warn('[FullyOpinionated] ANTHROPIC_API_KEY not set — skipping Claude ranking')
    return pool.slice(0, 5)
  }

  // maxRetries handles transient 529 overloaded errors with exponential backoff
  const client = new Anthropic({ apiKey, maxRetries: 4 })

  // Cap at 30 articles to keep token count reasonable (~3k input tokens)
  const candidates = pool.slice(0, 30)

  // Build the numbered candidate list for the prompt
  const candidateList = candidates
    .map((a, i) => `[${i}] Title: ${a.title}\n    Description: ${a.description}`)
    .join('\n\n')

  const prompt = `You are an editorial curator for FullyOpinionated, a serious editorial publication.

Section focus: ${SECTION_FOCUS[section]}

From the candidates below, select the 5 most editorially compelling articles. Prioritise:
- Direct relevance to the section's editorial focus
- Specificity and depth over vague generality
- Consequential, non-obvious angles
- Variety — do not pick 5 versions of the same story

Return ONLY a valid JSON array of exactly 5 zero-based indices, best article first.
Example format: [3, 0, 12, 7, 1]
Do not include any other text, explanation, or markdown.

Candidates:
${candidateList}`

  const message = await client.messages.create({
    model:      'claude-haiku-4-5-20251001',
    max_tokens: 64,
    messages:   [{ role: 'user', content: prompt }],
  })

  // Strip markdown code fences if Claude wraps the response (e.g. ```json ... ```)
  const raw = (message.content[0] as { type: string; text: string }).text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()

  // Parse the returned index array
  const indices: number[] = JSON.parse(raw)

  if (!Array.isArray(indices) || indices.length === 0) {
    throw new Error('Claude returned an unexpected response format')
  }

  // Map indices back to articles, guard out-of-bounds
  return indices
    .filter(i => typeof i === 'number' && i >= 0 && i < candidates.length)
    .slice(0, 5)
    .map(i => candidates[i])
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

async function fetchSection(section: SectionKey): Promise<NewsItem[]> {
  const apiKey = process.env.CURRENTS_API_KEY
  if (!apiKey) throw new Error('CURRENTS_API_KEY is not set')

  // Step 1: run 3 queries in parallel
  const queries  = SECTION_QUERIES[section]
  const batches  = await Promise.all(queries.map(q => fetchQuery(q, apiKey)))

  // Step 2: merge + dedupe
  const pool = mergeAndDedup(batches)

  if (pool.length === 0) {
    throw new Error(`No articles in pool for section "${section}"`)
  }

  console.log(`[FullyOpinionated] section="${section}" pool=${pool.length} articles before ranking`)

  // Step 3: Claude ranking — with fallback to first 5 if it fails
  let ranked: CurrentsArticle[]
  try {
    ranked = await rankWithClaude(pool, section)
  } catch (err) {
    console.error(`[FullyOpinionated] Claude ranking failed for "${section}":`, err)
    ranked = pool.slice(0, 5) // graceful fallback
  }

  if (ranked.length === 0) {
    throw new Error(`No ranked articles for section "${section}"`)
  }

  if (ranked.length < 5) {
    console.warn(
      `[FullyOpinionated] Only ${ranked.length} article(s) after ranking for "${section}" — expected 5`
    )
  }

  return ranked.map((article, index) => toNewsItem(article, section, index))
}

/**
 * Fetches and ranks live news for all three sections in parallel.
 * Any section that fails falls back silently to curated static data.
 */
export async function fetchAllNews(): Promise<NewsData> {
  const fallback = staticNews as NewsData

  const [workResult, eduResult, connResult] = await Promise.allSettled([
    fetchSection('work'),
    fetchSection('education'),
    fetchSection('connection'),
  ])

  for (const [label, result] of [
    ['work',       workResult],
    ['education',  eduResult],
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
