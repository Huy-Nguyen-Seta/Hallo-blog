import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import '@/styles/globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { AuthProvider } from '@/context/AuthContext';

const inter = Inter({ subsets: ['latin', 'vietnamese'], variable: '--font-sans' });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://hallo.co';
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#111111' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Hallo Blog – Travel Tips & eSIM Guides',
    template: '%s | Hallo Blog',
  },
  description: 'Travel insights, destination guides, and eSIM tips for global explorers.',
  keywords: ['esim', 'travel', 'connectivity', 'guide', 'blog'],
  referrer: 'origin-when-cross-origin',
  formatDetection: { telephone: false },
  openGraph: {
    type: 'website',
    siteName: 'Hallo Blog',
    locale: 'en_US',
    url: `${SITE_URL}${BASE}`,
    title: 'Hallo Blog – Travel Tips & eSIM Guides',
    description: 'Travel insights, destination guides, and eSIM tips for global explorers.',
    images: [{ url: `${SITE_URL}/og-default.png`, width: 1200, height: 630, alt: 'Hallo Blog' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@hallo',
    creator: '@hallo',
    images: [`${SITE_URL}/og-default.png`],
  },
  alternates: { canonical: `${SITE_URL}${BASE}` },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: 'Hallo',
  url: SITE_URL,
  logo: {
    '@type': 'ImageObject',
    '@id': `${SITE_URL}/#logo`,
    url: `${SITE_URL}/logo.png`,
    width: 512,
    height: 512,
  },
  sameAs: [
    'https://twitter.com/hallo',
    'https://www.facebook.com/hallo',
    'https://www.linkedin.com/company/hallo',
  ],
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'Hallo Blog',
  url: `${SITE_URL}${BASE}/`,
  description: 'Travel insights, destination guides, and eSIM tips for global explorers.',
  inLanguage: 'en',
  publisher: { '@id': `${SITE_URL}/#organization` },
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${SITE_URL}${BASE}/?search={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        {/* Preconnect to image/API origin */}
        <link rel="preconnect" href={API_URL} />
        <link rel="dns-prefetch" href={API_URL} />
        {/* Inline theme init — runs before paint to avoid flash */}
        <script dangerouslySetInnerHTML={{ __html: `
          (function(){
            try {
              var s = localStorage.getItem('theme');
              var dark = s === 'dark' || (!s && window.matchMedia('(prefers-color-scheme: dark)').matches);
              if (dark) document.documentElement.classList.add('dark');
            } catch(e){}
          })();
        `}} />
      </head>
      <body className="min-h-screen flex flex-col bg-background text-foreground">
        {/* Skip-to-content for keyboard/screen-reader users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-lg focus:text-white focus:text-sm focus:font-medium focus:outline-none"
          style={{ background: 'var(--primary)' }}
        >
          Skip to content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <AuthProvider>
          <Header />
          <main id="main-content" className="flex-1 pt-14 sm:pt-16">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
