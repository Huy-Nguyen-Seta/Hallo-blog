import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { getPosts, getCategories, getTags, getImageUrl } from '@/lib/api';
import PostCard from '@/components/blog/PostCard';
import Pagination from '@/components/ui/Pagination';
import type { BlogCategory } from '@/lib/types';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://hallo.co';

interface SearchParams { page?: string; search?: string; category?: string; tag?: string; }

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const { page = '1', search = '', category = '', tag = '' } = searchParams;
  const pageNum = parseInt(page);
  const isFiltered = !!(search || category || tag);
  // { absolute } bypasses the root template so we control the full title string
  let title = 'Hallo Blog – Travel Tips & eSIM Guides';
  if (search) title = `Search: "${search}" | Hallo Blog`;
  else if (category) title = `Category: ${category} | Hallo Blog`;
  else if (tag) title = `Tag: #${tag} | Hallo Blog`;
  if (pageNum > 1) title += ` – Page ${page}`;
  const desc = 'Travel insights, destination guides, and eSIM tips for global explorers.';
  const noIndex = isFiltered || pageNum > 1;

  return {
    title: { absolute: title },
    description: desc,
    openGraph: {
      title,
      description: desc,
      type: 'website',
      locale: 'en_US',
      url: `${SITE_URL}${BASE}/`,
      siteName: 'Hallo Blog',
      images: [{ url: `${SITE_URL}/og-default.png`, width: 1200, height: 630, alt: 'Hallo Blog' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: desc,
      images: [`${SITE_URL}/og-default.png`],
    },
    alternates: { canonical: `${SITE_URL}${BASE}/` },
    ...(noIndex && { robots: { index: false, follow: true } }),
  };
}

/* ── Section heading — Blog-website magazine style ── */
function SectionHeading({
  children,
  description,
  href,
  hrefLabel = 'See all',
  tag,
}: {
  children: React.ReactNode;
  description?: string;
  href?: string;
  hrefLabel?: string;
  tag?: string;
}) {
  return (
    <div className="mb-8 md:mb-10">
      {tag && <p className="section-tag">{tag}</p>}
      <div className="flex items-end justify-between gap-4">
        <div className="max-w-xl">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight"
            style={{ color: 'var(--foreground)' }}>
            {children}
          </h2>
          {description && (
            <p className="mt-1.5 text-sm" style={{ color: 'var(--muted-foreground)' }}>
              {description}
            </p>
          )}
        </div>
        {href && (
          <Link
            href={href}
            className="inline-flex items-center gap-1.5 flex-shrink-0 text-[10px] sm:text-xs font-semibold
                       px-3 sm:px-3.5 py-1.5 rounded-full border transition-all duration-200
                       hover:shadow-sm hover:-translate-y-px group/more"
            style={{
              color: 'var(--muted-foreground)',
              borderColor: 'var(--border)',
              background: 'var(--card)',
            }}
          >
            {hrefLabel}
            <ArrowRight className="h-3 sm:h-3.5 w-3 sm:w-3.5 group-hover/more:translate-x-0.5 transition-transform duration-200" />
          </Link>
        )}
      </div>
    </div>
  );
}

/* ── Category card ── */
function CategoryCard({ cat, index }: { cat: BlogCategory; index: number }) {
  const coverUrl = getImageUrl(cat.image);
  const fallbackGrads = [
    'linear-gradient(135deg,#ef233c,#9d0208)',
    'linear-gradient(135deg,#667eea,#764ba2)',
    'linear-gradient(135deg,#0f2027,#2c5364)',
    'linear-gradient(135deg,#f7971e,#d90429)',
    'linear-gradient(135deg,#11998e,#1a6b5a)',
    'linear-gradient(135deg,#373b44,#4286f4)',
    'linear-gradient(135deg,#fc5c7d,#6a3093)',
    'linear-gradient(135deg,#1a1a2e,#d90429)',
  ];
  const grad = fallbackGrads[index % fallbackGrads.length];

  return (
    <Link
      href={`/category/${cat.slug}`}
      className="group relative block rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1.5"
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      {/* Image / fallback */}
      <div className="relative overflow-hidden" style={{ aspectRatio: '4/3' }}>
        {coverUrl ? (
          <Image
            src={coverUrl} alt={cat.name} fill
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-600 ease-out"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center select-none" style={{ background: grad }}>
            <span className="text-8xl font-black text-white" style={{ opacity: 0.15 }}>
              {cat.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}

        {/* Gradient overlay — deepens on hover */}
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background: 'linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.05) 100%)',
            opacity: 0.9,
          }}
        />

        {/* Bottom content */}
        <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-white leading-tight line-clamp-1 drop-shadow">
              {cat.name}
            </h3>
            {cat.description && (
              <p className="text-[11px] mt-0.5 line-clamp-1 leading-snug" style={{ color: 'rgba(255,255,255,0.6)' }}>
                {cat.description}
              </p>
            )}
          </div>

          {/* Arrow pill — slides in on hover */}
          <div
            className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
                       opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0
                       transition-all duration-300 ease-out"
            style={{ background: 'rgba(255,255,255,0.22)', backdropFilter: 'blur(6px)' }}
          >
            <ArrowRight className="h-3.5 w-3.5 text-white" />
          </div>
        </div>

        {/* Top-left accent line */}
        <div
          className="absolute top-0 left-0 h-1 w-0 group-hover:w-full transition-all duration-500 ease-out"
          style={{ background: 'var(--gradient-primary)' }}
        />
      </div>
    </Link>
  );
}

export default async function BlogIndexPage({ searchParams }: { searchParams: SearchParams }) {
  const hasPageParam = searchParams.page !== undefined;

  const page = parseInt(searchParams.page || '1');
  const search = searchParams.search ?? '';
  const category = searchParams.category ?? '';
  const tag = searchParams.tag ?? '';

  const isFiltered =
    searchParams.search !== undefined ||
    searchParams.category !== undefined ||
    searchParams.tag !== undefined;

  const hasActualFilter = !!search.trim() || !!category.trim() || !!tag.trim();

  // Magazine layout on the bare homepage; flat list once paginated or filtered.
  const isHomepage = !hasPageParam && !isFiltered;
  const isListMode = hasPageParam || isFiltered;

  const [{ posts, pagination }, categories, tags] = await Promise.all([
    getPosts({ page, limit: 20, search, category, tag }),
    getCategories(),
    getTags(),
  ]);

  // Post allocation for the magazine homepage
  const hero        = isHomepage ? posts[0]           : null;
  const mag2Center  = isHomepage ? posts[1]           : null;
  const mag2Left    = isHomepage ? posts.slice(2, 4)  : [];
  const mag2Right   = isHomepage ? posts.slice(4, 6)  : [];
  const mag1Large   = isHomepage ? posts[6]           : null;
  const mag1Compact = isHomepage ? posts.slice(7, 11) : [];
  const gridPosts   = isHomepage ? posts.slice(11)    : posts;

  const buildHref = (p: number) => {
    const qs = new URLSearchParams();
    // Always set page so the link lands in list mode rather than the magazine view.
    if (p >= 1) qs.set('page', String(p));
    if (search) qs.set('search', search);
    if (category) qs.set('category', category);
    if (tag) qs.set('tag', tag);
    return `/?${qs.toString()}`;
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>

      {/* Search hero — top of every page */}
      <section className="relative overflow-hidden border-b" style={{ borderColor: 'var(--border)' }}>
        {/* Background layers */}
        <div className="absolute inset-0" style={{ background: 'var(--card)' }} />
        {/* Dot grid pattern */}
        <div className="absolute inset-0 bg-dot-pattern opacity-40" />
        {/* Radial glow */}
        <div className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 70% 80% at 50% -10%, color-mix(in srgb, var(--primary) 9%, transparent), transparent)' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 lg:py-20">
          <div className="max-w-2xl mx-auto text-center">

            {/* Live badge */}
            <div className="inline-flex items-center gap-2 mb-5 px-4 py-1.5 rounded-full text-xs font-semibold border"
              style={{
                background: 'color-mix(in srgb, var(--primary) 8%, transparent)',
                color: 'var(--primary-dark)',
                borderColor: 'color-mix(in srgb, var(--primary) 20%, transparent)',
              }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse-dot" style={{ background: 'var(--primary)' }} />
              Travel · Destinations · eSIM
            </div>

            {/* Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold mb-3 sm:mb-4 leading-tight tracking-tight">
              <span className="text-gradient">Hallo</span>{' '}
              <span style={{ color: 'var(--foreground)' }}>Blog</span>
            </h1>
            <p className="text-base sm:text-lg mb-6 sm:mb-8 max-w-lg mx-auto leading-relaxed"
              style={{ color: 'var(--muted-foreground)' }}>
              Explore travel tips, eSIM guides &amp; destination stories from around the world.
            </p>

            {/* Search form */}
            <form method="GET" action="/blog" className="relative mb-5">
              <Search
                className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 h-5 w-5 pointer-events-none"
                style={{ color: 'var(--muted-foreground)' }}
              />
              <input
                type="search"
                name="search"
                defaultValue={search}
                placeholder="Search articles, destinations, eSIM tips…"
                className="w-full pl-12 sm:pl-14 pr-28 sm:pr-32 py-4 rounded-2xl
                           text-sm sm:text-base outline-none transition-all
                           focus:ring-2 focus:ring-[var(--primary)]/30"
                style={{
                  background: 'var(--background)',
                  border: '1.5px solid var(--border)',
                  color: 'var(--foreground)',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                }}
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary py-2 px-4 sm:px-5 text-xs sm:text-sm"
              >
                Search
              </button>
            </form>

            {/* Stats row */}
            {(pagination.total > 0 || categories.length > 0) && (
              <div className="flex items-center justify-center gap-5 mb-5 text-xs"
                style={{ color: 'var(--muted-foreground)' }}>
                {pagination.total > 0 && (
                  <span>
                    <span className="font-bold" style={{ color: 'var(--foreground)' }}>{pagination.total}+</span>
                    {' '}Articles
                  </span>
                )}
                {categories.length > 0 && (
                  <>
                    <span className="w-px h-3" style={{ background: 'var(--border)' }} />
                    <span>
                      <span className="font-bold" style={{ color: 'var(--foreground)' }}>{categories.length}</span>
                      {' '}Topics
                    </span>
                  </>
                )}
                {tags.length > 0 && (
                  <>
                    <span className="w-px h-3" style={{ background: 'var(--border)' }} />
                    <span>
                      <span className="font-bold" style={{ color: 'var(--foreground)' }}>{tags.length}</span>
                      {' '}Tags
                    </span>
                  </>
                )}
              </div>
            )}

            {/* Category pills */}
            {categories.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2">
                {categories.slice(0, 7).map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    className="category-pill text-sm"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Filtered / paginated state */}
      {isListMode && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {hasActualFilter && (
            <div className="flex items-center gap-3 mb-8">
              <span className="block w-1 h-6 rounded-full flex-shrink-0"
                style={{ background: 'var(--primary)' }} />
              <h2 className="text-xl font-bold" style={{ color: 'var(--foreground)' }}>
                {search && `Results for "${search}"`}
                {category && `Category: ${category}`}
                {tag && `Tag: #${tag}`}
              </h2>
              <Link
                href={`/?search= `}
                className="text-xs px-3 py-1 rounded-full border transition-colors"
                style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
              >
                Clear ✕
              </Link>
            </div>
          )}
          {!isFiltered && (
            <SectionHeading description={`${pagination.total} articles total`} tag="Browse">
              All Articles
            </SectionHeading>
          )}

          {posts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {posts.map((p) => <PostCard key={p.id} post={p} />)}
            </div>
          ) : (
            <div className="py-24 text-center">
              <p className="text-lg mb-4" style={{ color: 'var(--muted-foreground)' }}>No posts found.</p>
              <Link href={`/`} className="text-sm" style={{ color: 'var(--primary)' }}>
                ← Back to all posts
              </Link>
            </div>
          )}
          <Pagination page={pagination.page} totalPages={pagination.totalPages} buildHref={buildHref} />
        </div>
      )}

      {/* Homepage — magazine layout */}
      {isHomepage && posts.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'ItemList',
              '@id': `${SITE_URL}${BASE}/#itemlist`,
              url: `${SITE_URL}${BASE}/`,
              name: 'Hallo Blog – Featured Articles',
              numberOfItems: pagination.total,
              itemListElement: posts.slice(0, 10).map((p, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                url: p.canonicalUrl || `${SITE_URL}${BASE}/${p.slug}`,
                name: p.title,
              })),
            }),
          }}
        />
      )}

      {isHomepage && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* ── 1. HERO — full-width featured post ── */}
          {hero && (
            <section className="pt-10 lg:pt-14 pb-10 lg:pb-12 border-b"
              style={{ borderColor: 'var(--border)' }}>
              <PostCard post={hero} featured />
            </section>
          )}

          {/* ── 2. SECTION MAGAZINE 2 ── */}
          {/* "Featured Topics" — category tabs + balanced 4-col grid */}
          {(mag2Center || mag2Left.length > 0 || mag2Right.length > 0) && (
            <section className="py-10 lg:py-16 border-b" style={{ borderColor: 'var(--border)' }}>

              {/* Heading + category link tabs */}
              <div className="mb-8">
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div className="flex items-center gap-3">
                    <span className="block w-1 h-8 rounded-full flex-shrink-0"
                      style={{ background: 'var(--primary)' }} />
                    <h2 className="text-2xl md:text-3xl font-bold tracking-tight"
                      style={{ color: 'var(--foreground)' }}>
                      Featured Topics
                    </h2>
                  </div>
                  <Link
                    href={`/?page=1`}
                    className="inline-flex items-center gap-1.5 shrink-0 text-xs sm:text-sm
                               font-medium transition-colors group/more"
                    style={{ color: 'var(--muted-foreground)' }}
                  >
                    See all{' '}
                    <ArrowRight className="h-3.5 sm:h-4 w-3.5 sm:w-4 group-hover/more:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
                {/* Scrollable category tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar -mx-1 px-1">
                  {categories.slice(0, 10).map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/category/${cat.slug}`}
                      className="flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium
                                 border transition-all hover:border-primary hover:text-primary
                                 hover:bg-primary/5"
                      style={{
                        borderColor: 'var(--border)',
                        color: 'var(--muted-foreground)',
                        background: 'var(--card)',
                      }}
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Balanced 4-column grid:
                  Mobile:   Center → Left → Right (most-important card first)
                  lg/xl:    [2×Card11 left] [Card2 large ×2cols] [2×Card11 right] */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {/* Left: second on mobile (order-2), first column on desktop (lg:order-1) */}
                {mag2Left.length > 0 && (
                  <div className="grid gap-6 content-start order-2 lg:order-1">
                    {mag2Left.map((p) => <PostCard key={p.id} post={p} />)}
                  </div>
                )}
                {/* Center: FIRST on mobile (order-1), center columns on desktop (lg:order-2 lg:col-span-2) */}
                {mag2Center && (
                  <div className="order-1 sm:col-span-2 lg:col-span-2 lg:order-2">
                    <PostCard post={mag2Center} variant="large" />
                  </div>
                )}
                {/* Right: always last (order-3) */}
                {mag2Right.length > 0 && (
                  <div className="grid gap-6 content-start order-3">
                    {mag2Right.map((p) => <PostCard key={p.id} post={p} />)}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ── 3. SECTION GRID CATEGORY BOX ── */}
          {categories.length > 0 && (
            <section className="py-10 lg:py-16 border-b" style={{ borderColor: 'var(--border)' }}>
              <SectionHeading description={`Explore ${categories.length} topics`} tag="Categories">
                Browse Topics
              </SectionHeading>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
                {categories.map((cat, i) => (
                  <CategoryCard key={cat.id} cat={cat} index={i} />
                ))}
              </div>
            </section>
          )}

          {/* ── 4. SECTION MAGAZINE 1 — Latest Articles ── */}
          {/* 1 × Card2 large left + 4 × Card6 compact right */}
          {(mag1Large || mag1Compact.length > 0) && (
            <section className="py-10 lg:py-16 border-b" style={{ borderColor: 'var(--border)' }}>
              <SectionHeading description="Hand-picked reads for you" tag="Latest">
                Latest Articles
              </SectionHeading>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                {mag1Large && <PostCard post={mag1Large} variant="large" />}
                {mag1Compact.length > 0 && (
                  <div className="grid gap-4 md:gap-5 content-start">
                    {mag1Compact.map((p) => <PostCard key={p.id} post={p} variant="compact" />)}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ── 5. MORE ARTICLES GRID ── */}
          {gridPosts.length > 0 && (
            <section className="py-10 lg:py-16">
              <SectionHeading
                href={`/?page=1`}
                hrefLabel="View all"
                description={`${pagination.total} articles in total`}
                tag="More"
              >
                More Articles
              </SectionHeading>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {gridPosts.map((p) => <PostCard key={p.id} post={p} />)}
              </div>
            </section>
          )}

          {/* ── 6. TAGS CLOUD ── */}
          {tags.length > 0 && (
            <div className="pt-2 pb-16 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-3 mb-4 pt-8">
                <span className="block w-1 h-6 rounded-full flex-shrink-0"
                  style={{ background: 'var(--primary)' }} />
                <h3 className="text-base font-bold" style={{ color: 'var(--foreground)' }}>
                  Popular Tags
                </h3>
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
      )}
    </div>
  );
}
