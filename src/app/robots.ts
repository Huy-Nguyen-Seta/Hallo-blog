import type { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://hallo.co';
// Must match the default in all page files (empty string, not '/blog')
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Belt-and-suspenders: pages also get robots:noindex via metadata.
        // Blocking query params prevents crawlers from discovering duplicate content.
        disallow: [
          `${BASE}/?search=`,
          `${BASE}/?category=`,
          `${BASE}/?tag=`,
          `${BASE}/?*search=`,
          `${BASE}/?*category=`,
          `${BASE}/?*tag=`,
        ],
      },
      // Googlebot: same disallow rules to save crawl budget
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: [
          `${BASE}/?search=`,
          `${BASE}/?category=`,
          `${BASE}/?tag=`,
          `${BASE}/?*search=`,
          `${BASE}/?*category=`,
          `${BASE}/?*tag=`,
        ],
      },
    ],
    sitemap: `${SITE_URL}${BASE}/sitemap.xml`,
  };
}
