import type { Metadata } from 'next'
import { Cormorant_Garamond, Special_Elite } from 'next/font/google'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import './globals.css'

// Editorial headlines — old press Garamond, more worn than Playfair
const cormorantGaramond = Cormorant_Garamond({
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-cormorant',
  display: 'swap',
})

// Masthead title — authentic typewriter key imprint aesthetic
const specialElite = Special_Elite({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-special-elite',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://fullyopinionated.com'),
  title: {
    default: 'FullyOpinionated — News for people who think in systems',
    template: '%s | FullyOpinionated',
  },
  description:
    'Three verticals. Curated signal. No noise. The best thinking on the Future of Work, Education, and Human Connection — in one editorial feed.',
  keywords: [
    'future of work',
    'future of education',
    'human connection',
    'curated news',
    'editorial',
    'AI and labour',
    'remote work',
    'credential collapse',
    'loneliness epidemic',
  ],
  openGraph: {
    title: 'FullyOpinionated',
    description: 'Three verticals. Curated signal. No noise.',
    url: 'https://fullyopinionated.com',
    siteName: 'FullyOpinionated',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FullyOpinionated',
    description: 'Three verticals. Curated signal. No noise.',
    creator: '@fullyopinionated',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  alternates: {
    canonical: 'https://fullyopinionated.com',
  },
}

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'FullyOpinionated',
  url: 'https://fullyopinionated.com',
  description:
    'Three verticals. Curated signal. No noise. The Future of Work, Education, and Human Connection.',
  publisher: {
    '@type': 'Organization',
    name: 'FullyOpinionated',
    url: 'https://fullyopinionated.com',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${specialElite.variable} ${GeistSans.variable} ${GeistMono.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className={GeistSans.className}>{children}</body>
    </html>
  )
}
