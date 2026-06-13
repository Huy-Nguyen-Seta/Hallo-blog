import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)'],
        serif: ['var(--font-serif)'],
        mono: ['var(--font-mono)'],
      },
      colors: {
        // Semantic tokens mirroring esim-master CSS variables
        background:  'var(--background)',
        foreground:  'var(--foreground)',
        card: {
          DEFAULT:    'var(--card)',
          foreground: 'var(--card-foreground)',
        },
        border:      'var(--border)',
        input:       'var(--input)',
        ring:        'var(--ring)',
        muted: {
          DEFAULT:    'var(--muted)',
          foreground: 'var(--muted-foreground)',
        },
        // Primary Red – matches esim-master primary palette
        primary: {
          DEFAULT: 'var(--primary)',
          second:  'var(--primary-second)',
          dark:    'var(--primary-dark)',
          light:   'var(--primary-light)',
          50:  '#fff1f2',
          100: '#ffe4e6',
          200: '#fecdd3',
          300: '#fda4af',
          400: '#fb7185',
          500: '#f43f5e',
          600: '#ef233c',
          700: '#d90429',
          800: '#9d0208',
          900: '#881337',
          950: '#4c0519',
        },
        // Zinc – mirrors esim-master secondary palette exactly
        zinc: {
          50:  '#fafafa',
          100: '#f4f4f5',
          200: '#e4e4e7',
          300: '#d4d4d8',
          400: '#a1a1aa',
          500: '#71717a',
          600: '#52525b',
          700: '#3f3f46',
          800: '#27272a',
          900: '#18181b',
          950: '#09090b',
        },
      },
      typography: (theme: any) => ({
        DEFAULT: {
          css: {
            maxWidth: 'none',
            // Body text: dark, readable — same as what user writes in editor
            color: '#374151',
            a: {
              color: '#ef233c',
              textDecoration: 'none',
              '&:hover': { color: '#d90429', textDecoration: 'underline' },
            },
            'h1,h2,h3,h4,h5': {
              color: '#111827',
              fontWeight: '700',
              scrollMarginTop: '5rem',
            },
            strong: { color: '#111827' },
            // Keep bullets/counters the browser default (dark) — do NOT set to primary
            'ul > li::marker': { color: '#374151' },
            'ol > li::marker': { color: '#374151' },
            code: {
              color: '#b91c1c',
              backgroundColor: '#fff1f2',
              padding: '2px 6px',
              borderRadius: '4px',
              fontSize: '0.875em',
            },
            'code::before': { content: 'none' },
            'code::after': { content: 'none' },
            'pre code': { color: 'inherit', backgroundColor: 'transparent', padding: 0 },
            pre: {
              backgroundColor: '#1f2937',
              borderRadius: '0.75rem',
            },
            blockquote: {
              borderLeftColor: '#ef233c',
              color: '#6b7280',
              fontStyle: 'normal',
            },
            img: { borderRadius: '0.75rem' },
            'figure figcaption': {
              color: '#9ca3af',
              textAlign: 'center',
              fontStyle: 'italic',
            },
            hr: { borderColor: '#e5e7eb' },
            'thead th': {
              color: '#111827',
              backgroundColor: '#f9fafb',
            },
            'tbody td': {
              borderColor: '#e5e7eb',
              color: '#374151',
            },
          },
        },
      }),
    },
  },
  plugins: [require('@tailwindcss/typography')],
};

export default config;
