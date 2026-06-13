import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Hallo Blog – Travel Tips & eSIM Guides';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://hallo.co').replace(/\/$/, '');
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '/blog';
const BLOG_DISPLAY_URL = `${SITE_URL.replace(/^https?:\/\//, '')}${BASE}`;

export default function Image() {
  const tags = ['Travel Tips', 'eSIM Guides', 'Destinations'];
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          background: 'linear-gradient(135deg, #ffffff 0%, #fff5f5 50%, #ffe4e6 100%)',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          padding: '60px',
        }}
      >
        {/* Logo + brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '36px' }}>
          <div
            style={{
              width: '76px',
              height: '76px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #ef233c, #d90429)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 32px rgba(239,35,60,0.35)',
            }}
          >
            <span style={{ color: 'white', fontSize: '40px', fontWeight: 900 }}>H</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ fontSize: '60px', fontWeight: 800, color: '#ef233c', lineHeight: 1 }}>
              Hallo
            </span>
            <span style={{ fontSize: '30px', fontWeight: 500, color: '#9ca3af', lineHeight: 1 }}>
              Blog
            </span>
          </div>
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: '28px',
            color: '#374151',
            textAlign: 'center',
            maxWidth: '820px',
            lineHeight: 1.55,
            fontWeight: 400,
            marginBottom: '44px',
          }}
        >
          Travel insights, destination guides &amp; eSIM tips for global explorers
        </div>

        {/* Pill tags */}
        <div style={{ display: 'flex', gap: '14px' }}>
          {tags.map((tag) => (
            <div
              key={tag}
              style={{
                padding: '10px 24px',
                borderRadius: '999px',
                background: 'rgba(239,35,60,0.08)',
                border: '1.5px solid rgba(239,35,60,0.22)',
                color: '#9d0208',
                fontSize: '20px',
                fontWeight: 600,
              }}
            >
              {tag}
            </div>
          ))}
        </div>

        {/* Bottom URL */}
        <div
          style={{
            position: 'absolute',
            bottom: '36px',
            right: '60px',
            fontSize: '16px',
            color: '#d1d5db',
            fontWeight: 400,
          }}
        >
          {BLOG_DISPLAY_URL}
        </div>
      </div>
    ),
    { ...size },
  );
}
