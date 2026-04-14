import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'FullyOpinionated — News for people who think in systems'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#FAF9F6',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          padding: '80px 96px',
          fontFamily: 'Georgia, serif',
          borderTop: '6px solid #0A0A0A',
        }}
      >
        {/* Publication name */}
        <div
          style={{
            fontSize: 80,
            color: '#0A0A0A',
            lineHeight: 1,
            marginBottom: 24,
            letterSpacing: '0.01em',
            fontFamily: '"Courier New", Courier, monospace',
            fontStyle: 'normal',
            fontWeight: 400,
          }}
        >
          FullyOpinionated
        </div>

        {/* Double rule */}
        <div
          style={{
            width: 120,
            borderTop: '3px double #0A0A0A',
            marginBottom: 32,
          }}
        />

        {/* Tagline */}
        <div
          style={{
            fontSize: 22,
            color: '#4A4945',
            marginBottom: 56,
            fontFamily: 'Helvetica Neue, Arial, sans-serif',
            fontWeight: 400,
            letterSpacing: '0.01em',
          }}
        >
          News for people who think in systems.
        </div>

        {/* Section tags — bordered monochrome */}
        <div style={{ display: 'flex', gap: 12 }}>
          {['Future of Work', 'Future of Education', 'Future of Connection'].map((label) => (
            <div
              key={label}
              style={{
                background: 'transparent',
                color: '#0A0A0A',
                border: '1px solid #0A0A0A',
                padding: '5px 14px',
                borderRadius: 0,
                fontSize: 11,
                fontWeight: 400,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                fontFamily: 'Courier New, monospace',
              }}
            >
              {label}
            </div>
          ))}
        </div>

        {/* Edition */}
        <div
          style={{
            position: 'absolute',
            bottom: 48,
            right: 96,
            fontSize: 11,
            color: '#9A9892',
            fontFamily: 'Courier New, monospace',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          Edition 14 · April 2026
        </div>
      </div>
    ),
    { ...size },
  )
}
