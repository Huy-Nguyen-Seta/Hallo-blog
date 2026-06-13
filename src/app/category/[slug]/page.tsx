import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Home } from 'lucide-react';
import { getPosts, getCategories, getTags, getImageUrl } from '@/lib/api';

export async function generateStaticParams() {
  try {
    const cats = await getCategories();
    return cats.map((c) => ({ slug: c.slug }));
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
  const categories = await getCategories();
  const cat = categories.find((c) => c.slug === params.slug);
  const name = cat?.name ?? params.slug;
  const page = parseInt(searchParams.page || '1');
  const desc = cat?.description
    ? `${cat.description} – Browse all ${name} articles on Hallo Blog.`
    : `Browse all articles in the ${name} category on Hallo Blog – travel tips, eSIM guides, and destination stories.`;
  const coverUrl = cat?.image ? getImageUrl(cat.image) : null;

  const ogImage = coverUrl ?? `${SITE_URL}/og-default.png`;
  return {
    title: page > 1 ? `${name} – Page ${page}` : name,
    description: desc,
    openGraph: {
      title: `${name} | Hallo Blog`,
      description: desc,
      type: 'website',
      locale: 'en_US',
      siteName: 'Hallo Blog',
      images: [{ url: ogImage, width: 1200, height: 630, alt: name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${name} | Hallo Blog`,
      description: desc,
      images: [ogImage],
    },
    alternates: { canonical: `${SITE_URL}${BASE}/category/${params.slug}` },
    ...(page > 1 && { robots: { index: false, follow: true } }),
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const page = parseInt(searchParams.page || '1');

  const [{ posts, pagination }, categories, tags] = await Promise.all([
    getPosts({ page, limit: 12, category: params.slug }),
    getCategories(),
    getTags(),
  ]);

  const currentCat = categories.find((c) => c.slug === params.slug);
  const coverUrl = getImageUrl(currentCat?.image);

  const buildHref = (p: number) => {
    const qs = p > 1 ? `?page=${p}` : '';
    return `/category/${params.slug}${qs}`;
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Blog', item: `${SITE_URL}${BASE}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: currentCat?.name ?? params.slug,
        item: `${SITE_URL}${BASE}/category/${params.slug}`,
      },
    ],
  };

  const catUrl = `${SITE_URL}${BASE}/category/${params.slug}`;
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${catUrl}#collection`,
    name: currentCat?.name ?? params.slug,
    description: currentCat?.description,
    url: catUrl,
    inLanguage: 'en',
    publisher: { '@id': `${SITE_URL}/#organization` },
  };

  const itemListSchema = posts.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${catUrl}#itemlist`,
    url: catUrl,
    name: `${currentCat?.name ?? params.slug} Articles`,
    numberOfItems: pagination.total,
    itemListElement: posts.slice(0, 10).map((post, i) => ({
      '@type': 'ListItem',
      position: (page - 1) * 12 + i + 1,
      url: post.canonicalUrl || `${SITE_URL}${BASE}/${post.slug}`,
      name: post.title,
    })),
  } : null;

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

      {/* ── CATEGORY HEADER ── */}
      {(() => {
        return coverUrl ? (
          /* With cover image — full banner like Blog-website PageArchive */
          <div className="relative w-full overflow-hidden aspect-[21/9] sm:aspect-[21/7]">
            <Image
              src={coverUrl}
              alt={currentCat?.name ?? params.slug}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent" />
            <div className="absolute inset-0 flex items-end">
              <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-10">
                <span className="badge-primary mb-3 inline-block">Category</span>
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight mb-2">
                  {currentCat?.name ?? params.slug}
                </h1>
                {currentCat?.description && (
                  <p className="text-white/80 text-base sm:text-lg max-w-xl">{currentCat.description}</p>
                )}
                <p className="mt-2 text-white/60 text-sm font-medium">
                  {pagination.total} {pagination.total === 1 ? 'article' : 'articles'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Without cover image — gradient background */
          <div className="relative overflow-hidden" style={{ background: 'var(--card)' }}>
            <div className="absolute inset-0 opacity-5" style={{ background: 'var(--gradient-primary)' }} />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 relative">
              <div className="max-w-2xl">
                <span className="badge-primary mb-4 inline-block">Category</span>
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold mb-4 leading-tight"
                  style={{ color: 'var(--foreground)' }}>
                  {currentCat?.name ?? params.slug}
                </h1>
                {currentCat?.description && (
                  <p className="text-lg" style={{ color: 'var(--muted-foreground)' }}>
                    {currentCat.description}
                  </p>
                )}
                <p className="mt-3 text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>
                  {pagination.total} {pagination.total === 1 ? 'article' : 'articles'}
                </p>
              </div>
            </div>
          </div>
        );
      })()}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">

        {/* ── Breadcrumb ── */}
        <nav aria-label="Breadcrumb" className="mb-8">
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
              <span
                aria-current="page"
                className="font-medium"
                style={{ color: 'var(--foreground)' }}
              >
                {currentCat?.name ?? params.slug}
              </span>
            </li>
          </ol>
        </nav>

        {/* ── CATEGORY FILTER TABS ── */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-10">
            <Link
              href={`/`}
              className="px-4 py-2 rounded-full text-sm font-medium border transition-all"
              style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)', background: 'var(--card)' }}
            >
              All
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className="px-4 py-2 rounded-full text-sm font-medium border transition-all"
                style={cat.slug === params.slug ? {
                  borderColor: 'var(--primary)',
                  color: 'var(--primary-dark)',
                  background: 'color-mix(in srgb, var(--primary) 10%, transparent)',
                } : {
                  borderColor: 'var(--border)',
                  color: 'var(--muted-foreground)',
                  background: 'var(--card)',
                }}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}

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
              No posts in this category yet.
            </p>
            <Link href={`/`} className="text-sm transition-colors"
              style={{ color: 'var(--primary)' }}>
              ← Back to all posts
            </Link>
          </div>
        )}

        {/* ── PAGINATION ── */}
        <Pagination page={pagination.page} totalPages={pagination.totalPages} buildHref={buildHref} />

        {/* ── TAGS CLOUD ── */}
        {tags.length > 0 && (
          <div className="mt-16 pt-8 border-t" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-3 mb-4">
              <span className="block w-1 h-6 rounded-full flex-shrink-0" style={{ background: 'var(--primary)' }} />
              <h3 className="text-base font-bold" style={{ color: 'var(--foreground)' }}>Popular Tags</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <Link key={t.id} href={`/tag/${t.slug}`} className="tag-badge">
                  #{t.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
