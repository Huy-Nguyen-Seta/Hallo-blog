import type { MetadataRoute } from 'next';
import { getPosts, getCategories, getTags } from '@/lib/api';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://hallo.co';
// Must match the default in all page files (empty string, not '/blog')
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let posts: Awaited<ReturnType<typeof getPosts>>['posts'] = [];
  let categories: Awaited<ReturnType<typeof getCategories>> = [];
  let tags: Awaited<ReturnType<typeof getTags>> = [];

  try {
    const [postsRes, cats, tgs] = await Promise.all([
      getPosts({ limit: 1000 }),
      getCategories(),
      getTags(),
    ]);
    posts = postsRes.posts;
    categories = cats;
    tags = tgs;
  } catch {
    // API not available at build time — return minimal sitemap
  }

  const now = new Date();

  const postUrls: MetadataRoute.Sitemap = posts
    .filter((post) => !post.noindex)
    .map((post) => ({
      url: post.canonicalUrl || `${SITE_URL}${BASE}/${post.slug}`,
      lastModified: post.updatedAt ? new Date(post.updatedAt) : now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

  const categoryUrls: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${SITE_URL}${BASE}/category/${cat.slug}`,
    lastModified: cat.updatedAt ? new Date(cat.updatedAt) : now,
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }));

  const tagUrls: MetadataRoute.Sitemap = tags.map((tag) => ({
    url: `${SITE_URL}${BASE}/tag/${tag.slug}`,
    lastModified: tag.updatedAt ? new Date(tag.updatedAt) : now,
    changeFrequency: 'monthly' as const,
    priority: 0.4,
  }));

  return [
    {
      url: `${SITE_URL}${BASE}/`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    ...postUrls,
    ...categoryUrls,
    ...tagUrls,
  ];
}
