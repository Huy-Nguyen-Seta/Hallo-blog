import type { Metadata } from 'next';
import Link from 'next/link';
import { Hash, Home } from 'lucide-react';
import { getPosts, getCategories, getTags } from '@/lib/api';

export async function generateStaticParams() {
  try {
    const tags = await getTags();
    return tags.map((t) => ({ slug: t.slug }));
  } catch { return []; }
}

export const revalidate = 60;
import PostCard from '@/components/blog/PostCard';
import Pagination from '@/components/ui/Pagination';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://hallo.co';

interface Params { slug: string }
interface SearchParams { page?: string }

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}): Promise<Metadata> {
  const tags = await getTags();
  const tagInfo = tags.find((t) => t.slug === params.slug);
  const name = tagInfo?.name ?? params.slug;
  const page = parseInt(searchParams.page || '1');
  const desc = `Explore all articles tagged with #${name} on Hallo Blog – travel tips, eSIM guides, and destination stories.`;

  return {
    title: page > 1 ? `#${name} – Page ${page}` : `#${name}`,
    description: desc,
    openGraph: {
      title: `#${name} | Hallo Blog`,
      description: desc,
      type: 'website',
      locale: 'en_US',
      siteName: 'Hallo Blog',
      images: [{ url: `${SITE_URL}/og-default.png`, width: 1200, height: 630, alt: `#${name} | Hallo Blog` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `#${name} | Hallo Blog`,
      description: desc,
      images: [`${SITE_URL}/og-default.png`],
    },
    alternates: { canonical: `${SITE_URL}${BASE}/tag/${params.slug}` },
    ...(page > 1 && { robots: { index: false, follow: true } }),
  };
}

export default async function TagPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const page = parseInt(searchParams.page || '1');

  const [{ posts, pagination }, categories, tags] = await Promise.all([
    getPosts({ page, limit: 12, tag: params.slug }),
    getCategories(),
    getTags(),
  ]);

  const currentTag = tags.find((t) => t.slug === params.slug);

  const buildHref = (p: number) => {
    const qs = p > 1 ? `?page=${p}` : '';
    return `/tag/${params.slug}${qs}`;
  };

  const tagUrl = `${SITE_URL}${BASE}/tag/${params.slug}`;

  const itemListSchema = posts.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${tagUrl}#itemlist`,
    url: tagUrl,
    name: `Articles tagged #${currentTag?.name ?? params.slug}`,
    numberOfItems: pagination.total,
    itemListElement: posts.slice(0, 10).map((post, i) => ({
      '@type': 'ListItem',
      position: (page - 1) * 12 + i + 1,
      url: post.canonicalUrl || `${SITE_URL}${BASE}/${post.slug}`,
      name: post.title,
    })),
  } : null;

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${tagUrl}#collection`,
    name: `#${currentTag?.name ?? params.slug}`,
    url: tagUrl,
    inLanguage: 'en',
    publisher: { '@id': `${SITE_URL}/#organization` },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Blog', item: `${SITE_URL}${BASE}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: `#${currentTag?.name ?? params.slug}`,
        item: tagUrl,
      },
    ],
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {itemListSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
        />
      )}

      {/* ── Breadcrumb ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-sm" style={{ color: 'var(--muted-foreground)' }}>
            <li>
              <Link
                href={`/`}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-primary font-medium"
              >
                <Home className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
                Blog
              </Link>
            </li>
            <li aria-hidden="true" className="select-none px-0.5 text-xs" style={{ color: 'var(--border)' }}>/</li>
            <li>
              <span aria-current="page" className="font-medium" style={{ color: 'var(--foreground)' }}>
                #{currentTag?.name ?? params.slug}
              </span>
            </li>
          </ol>
        </nav>
      </div>

      {/* ── TAG HEADER ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm"
            style={{ background: 'color-mix(in srgb, var(--primary) 12%, transparent)' }}>
            <Hash className="h-8 w-8" style={{ color: 'var(--primary)' }} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight"
              style={{ color: 'var(--foreground)' }}>
              {currentTag?.name ?? params.slug}
            </h1>
            <p className="mt-2 text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
              {pagination.total} {pagination.total === 1 ? 'article' : 'articles'}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">

        {/* ── POST GRID ── */}
        {posts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="py-24 text-center">
            <p className="text-lg mb-4" style={{ color: 'var(--muted-foreground)' }}>
              No posts with this tag yet.
            </p>
            <Link href={`/`} className="text-sm transition-colors"
              style={{ color: 'var(--primary)' }}>
              ← Back to all posts
            </Link>
          </div>
        )}

        {/* ── PAGINATION ── */}
        <Pagination page={pagination.page} totalPages={pagination.totalPages} buildHref={buildHref} />

        {/* ── OTHER TAGS ── */}
        {tags.length > 1 && (
          <div className="mt-16 pt-8 border-t" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-3 mb-4">
              <span className="block w-1 h-6 rounded-full flex-shrink-0" style={{ background: 'var(--primary)' }} />
              <h3 className="text-base font-bold" style={{ color: 'var(--foreground)' }}>Other Tags</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.filter((t) => t.slug !== params.slug).map((t) => (
                <Link key={t.id} href={`/tag/${t.slug}`} className="tag-badge">
                  #{t.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* ── CATEGORIES ── */}
        {categories.length > 0 && (
          <div className="mt-8 pt-8 border-t" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-3 mb-4">
              <span className="block w-1 h-6 rounded-full flex-shrink-0" style={{ background: 'var(--primary)' }} />
              <h3 className="text-base font-bold" style={{ color: 'var(--foreground)' }}>Browse Categories</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="px-4 py-1.5 rounded-full text-sm font-medium border transition-all hover:border-primary hover:text-primary"
                  style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)', background: 'var(--card)' }}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
