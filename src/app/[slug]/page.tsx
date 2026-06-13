import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Calendar, Clock, Eye, Home, Tag, Share2,
  Zap, ArrowRight, Twitter, Facebook, Linkedin,
} from 'lucide-react';
import { getPost, getPosts, getImageUrl, formatDate, estimateReadingTime } from '@/lib/api';
import PostContent from '@/components/blog/PostContent';
import CategoryBadge from '@/components/blog/CategoryBadge';
import PostCard from '@/components/blog/PostCard';
import CommentSection from '@/components/blog/CommentSection';
import ReadingProgress from '@/components/article/ReadingProgress';
import TableOfContents from '@/components/article/TableOfContents';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://hallo.co';
const MAIN_SITE = process.env.NEXT_PUBLIC_MAIN_SITE_URL || '/';

interface Params { slug: string }

function getWordCount(html: string): number {
  return html.replace(/<[^>]+>/g, '').trim().split(/\s+/).filter(Boolean).length;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) return { title: 'Post not found' };

  const canonicalUrl = post.canonicalUrl || `${SITE_URL}${BASE}/${post.slug}`;
  const seoTitle = post.metaTitle || post.title;
  const seoDescription = post.metaDescription || post.excerpt || undefined;
  const ogImgUrl = getImageUrl(post.ogImage || post.featuredImage);
  const twitterImgUrl = getImageUrl(post.twitterImage || post.ogImage || post.featuredImage);
  const ogTitle = post.ogTitle || seoTitle;
  const ogDescription = post.ogDescription || seoDescription;
  const twitterTitle = post.twitterTitle || ogTitle;
  const twitterDescription = post.twitterDescription || ogDescription;

  const hasRobotsOverride =
    post.noindex || post.nofollow || post.noarchive || post.nosnippet ||
    post.noimageindex || post.maxSnippet != null ||
    post.maxVideoPreview != null || post.maxImagePreview != null;

  const robotsOverride = hasRobotsOverride ? {
    index: !post.noindex,
    follow: !post.nofollow,
    ...(post.noarchive && { noarchive: true }),
    ...(post.nosnippet && { nosnippet: true }),
    ...(post.noimageindex && { noimageindex: true }),
    googleBot: {
      index: !post.noindex,
      follow: !post.nofollow,
      ...(post.noimageindex && { noimageindex: true }),
      'max-image-preview': (post.maxImagePreview as 'none' | 'standard' | 'large' | null) ?? 'large',
      'max-snippet': post.maxSnippet ?? -1,
      'max-video-preview': post.maxVideoPreview ?? -1,
    },
  } : undefined;

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: post.metaKeywords?.length ? post.metaKeywords : undefined,
    alternates: { canonical: canonicalUrl },
    ...(robotsOverride && { robots: robotsOverride }),
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      type: 'article',
      url: canonicalUrl,
      locale: 'en_US',
      siteName: 'Hallo Blog',
      publishedTime: post.publishedAt || undefined,
      modifiedTime: post.updatedAt || undefined,
      authors: post.author ? [post.author.name] : undefined,
      tags: post.tags?.length ? post.tags.map((t) => t.name) : undefined,
      images: ogImgUrl
        ? [{ url: ogImgUrl, width: 1200, height: 630, alt: ogTitle }]
        : [{ url: `${SITE_URL}/og-default.png`, width: 1200, height: 630, alt: 'Hallo Blog' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: twitterTitle,
      description: twitterDescription,
      images: twitterImgUrl ? [twitterImgUrl] : [`${SITE_URL}/og-default.png`],
    },
  };
}

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const { posts } = await getPosts({ limit: 1000 });
    return posts
      .filter((p) => p.slug && p.slug !== '/')
      .map((p) => ({ slug: p.slug }));
  } catch { return []; }
}

export default async function PostPage({ params }: { params: Params }) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  const imageUrl = getImageUrl(post.featuredImage);
  const readTime = estimateReadingTime(post.content);
  const wc = getWordCount(post.content);
  const url = `${SITE_URL}${BASE}/${post.slug}`;

  let relatedPosts: typeof post[] = [];
  try {
    const { posts } = await getPosts({ limit: 4, category: post.categories[0]?.slug });
    relatedPosts = posts.filter((p) => p.slug !== post.slug).slice(0, 3);
  } catch { relatedPosts = []; }

  const canonicalUrl = post.canonicalUrl || url;
  const seoTitle = post.metaTitle || post.title;
  const seoDescription = post.metaDescription || post.excerpt || undefined;
  const rawSchemaType = post.schemaType || 'BlogPosting';
  const schemaType = (rawSchemaType === 'FAQPage' && !post.faqItems?.length) ? 'BlogPosting' : rawSchemaType;
  const publisher = { '@id': `${SITE_URL}/#organization` };
  const articleReadTime = post.readingTime ?? readTime;

  let articleSchema: Record<string, unknown>;

  const authorEntity = post.author
    ? {
        '@type': 'Person',
        '@id': `${SITE_URL}${BASE}/#author-${post.author.id}`,
        name: post.author.name,
      }
    : undefined;

  if (schemaType === 'FAQPage' && post.faqItems?.length) {
    articleSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faqpage`,
      url: canonicalUrl,
      datePublished: post.publishedAt || post.createdAt || undefined,
      dateModified: post.updatedAt,
      inLanguage: 'en',
      author: authorEntity,
      publisher,
      mainEntity: post.faqItems.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    };
  } else if (schemaType === 'HowTo') {
    articleSchema = {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      '@id': `${canonicalUrl}#howto`,
      name: seoTitle,
      description: seoDescription,
      url: canonicalUrl,
      datePublished: post.publishedAt || post.createdAt || undefined,
      dateModified: post.updatedAt,
      inLanguage: 'en',
      author: authorEntity,
      publisher,
      image: imageUrl
        ? { '@type': 'ImageObject', url: imageUrl, width: 1200, height: 630 }
        : undefined,
    };
  } else {
    articleSchema = {
      '@context': 'https://schema.org',
      '@type': schemaType,
      '@id': `${canonicalUrl}#article`,
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
      isPartOf: { '@type': 'WebSite', '@id': `${SITE_URL}/#website` },
      headline: seoTitle,
      description: seoDescription,
      url: canonicalUrl,
      datePublished: post.publishedAt || post.createdAt || undefined,
      dateModified: post.updatedAt,
      inLanguage: 'en',
      isAccessibleForFree: true,
      ...(wc > 0 && { wordCount: wc }),
      timeRequired: `PT${articleReadTime}M`,
      articleSection: post.categories[0]?.name,
      keywords: post.metaKeywords?.length ? post.metaKeywords.join(', ') : undefined,
      author: authorEntity,
      image: imageUrl
        ? { '@type': 'ImageObject', url: imageUrl, width: 1200, height: 630 }
        : undefined,
      publisher,
      ...(post.viewCount > 0 && {
        interactionStatistic: {
          '@type': 'InteractionCounter',
          interactionType: { '@type': 'ReadAction' },
          userInteractionCount: post.viewCount,
        },
      }),
    };
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Blog', item: `${SITE_URL}${BASE}/` },
      ...(post.categories[0]
        ? [{
            '@type': 'ListItem',
            position: 2,
            name: post.categories[0].name,
            item: `${SITE_URL}${BASE}/category/${post.categories[0].slug}`,
          }]
        : []),
      {
        '@type': 'ListItem',
        position: post.categories[0] ? 3 : 2,
        name: post.title,
        item: canonicalUrl,
      },
    ],
  };

  const faqSchema = (post.faqItems?.length && schemaType !== 'FAQPage')
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        url: canonicalUrl,
        inLanguage: 'en',
        publisher,
        mainEntity: post.faqItems.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      }
    : null;

  const shareUrl = canonicalUrl;
  const twitterShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(shareUrl)}`;
  const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const liShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}
      <ReadingProgress />

      <div className="min-h-screen" style={{ background: 'var(--background)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-16 sm:pb-20">

          {/* ── Outer flex: content cột trái + TOC cột phải ── */}
          <div className="xl:flex xl:gap-10 xl:items-start">

            {/* ── Cột trái: breadcrumb + header + image + article ── */}
            <div className="min-w-0 flex-1">

              {/* ── Breadcrumb ── */}
              <nav aria-label="Breadcrumb" className="mb-5 sm:mb-7">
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
                  {post.categories[0] && (
                    <>
                      <li aria-hidden="true" className="select-none text-xs" style={{ color: 'var(--border)' }}>/</li>
                      <li>
                        <Link href={`/category/${post.categories[0].slug}`} className="transition-colors hover:text-primary">
                          {post.categories[0].name}
                        </Link>
                      </li>
                    </>
                  )}
                  <li aria-hidden="true" className="select-none text-xs" style={{ color: 'var(--border)' }}>/</li>
                  <li className="min-w-0">
                    <span aria-current="page" className="line-clamp-1 font-medium" style={{ color: 'var(--foreground)' }}>
                      {post.title}
                    </span>
                  </li>
                </ol>
              </nav>

              {/* ── Article header ── */}
              <header className="mb-7 sm:mb-9">
                {post.categories.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {post.categories.map((cat) => <CategoryBadge key={cat.id} category={cat} />)}
                  </div>
                )}

                <h1
                  className="text-2xl sm:text-3xl lg:text-[2.75rem] font-extrabold leading-[1.2] tracking-tight mb-5"
                  style={{ color: 'var(--foreground)' }}
                >
                  {post.title}
                </h1>

                <div
                  className="flex items-center gap-3 pt-4 border-t"
                  style={{ borderColor: 'var(--border)' }}
                >
                  {post.author && (
                    <span
                      className="inline-flex items-center justify-center w-10 h-10 rounded-full text-sm font-bold text-white flex-shrink-0 select-none"
                      style={{ background: 'var(--gradient-primary)' }}
                    >
                      {post.author.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                    {post.author && (
                      <p className="text-sm font-semibold leading-tight truncate" style={{ color: 'var(--foreground)' }}>
                        {post.author.name}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-xs" style={{ color: 'var(--muted-foreground)' }}>
                      <time dateTime={post.publishedAt ?? undefined} className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(post.publishedAt)}
                      </time>
                      <span aria-hidden="true">·</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {articleReadTime} min read
                      </span>
                      {post.viewCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {post.viewCount.toLocaleString()} views
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </header>

              {/* ── Featured image ── */}
              {imageUrl && (
                <div className="relative mb-8 sm:mb-10">
                  <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9] rounded-2xl overflow-hidden shadow-xl">
                    <Image
                      src={imageUrl}
                      alt={post.featuredImageAlt || post.title}
                      fill
                      priority
                      sizes="(max-width: 1280px) 100vw, 896px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent" />
                  </div>
                </div>
              )}

              {/* ── Article body ── */}
              <article>

                {post.excerpt && (
                  <p
                    className="text-base sm:text-lg leading-relaxed mb-7 sm:mb-9 pl-4 sm:pl-5 py-3.5 pr-4 rounded-r-xl"
                    style={{
                      color: 'var(--muted-foreground)',
                      borderLeft: '4px solid var(--primary)',
                      background: 'color-mix(in srgb, var(--primary) 6%, transparent)',
                      fontStyle: 'italic',
                    }}
                  >
                    {post.excerpt}
                  </p>
                )}

                <div id="article-content">
                  <PostContent html={post.content} />
                </div>

                {/* ── Tags + Share card ── */}
                <div
                  className="mt-10 rounded-2xl overflow-hidden"
                  style={{ border: '1px solid var(--border)' }}
                >
                  {post.tags.length > 0 && (
                    <div
                      className="px-5 py-4 flex flex-wrap items-center gap-2 border-b"
                      style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}
                    >
                      <Tag className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--muted-foreground)' }} />
                      {post.tags.map((t) => (
                        <Link key={t.id} href={`/tag/${t.slug}`} className="tag-badge">
                          #{t.name}
                        </Link>
                      ))}
                    </div>
                  )}

                  <div className="px-5 py-4" style={{ background: 'var(--card)' }}>
                    <p className="flex items-center gap-2 text-sm font-semibold mb-3" style={{ color: 'var(--foreground)' }}>
                      <Share2 className="h-4 w-4" style={{ color: 'var(--primary)' }} />
                      Share this article
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: 'Twitter',  href: twitterShareUrl, color: '#1DA1F2', Icon: Twitter },
                        { label: 'Facebook', href: fbShareUrl,      color: '#1877F2', Icon: Facebook },
                        { label: 'LinkedIn', href: liShareUrl,      color: '#0A66C2', Icon: Linkedin },
                      ].map(({ label, href, color, Icon }) => (
                        <a
                          key={label}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl text-sm font-medium border transition-all duration-200 hover:-translate-y-px text-[var(--social-c)] border-[var(--social-c)] hover:text-white hover:border-transparent hover:bg-[var(--social-c)]"
                          style={{ '--social-c': color, minWidth: '90px' } as React.CSSProperties}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {label}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* ── eSIM CTA ── */}
                <div
                  className="mt-8 rounded-2xl p-6 sm:p-8 relative overflow-hidden"
                  style={{ background: 'var(--gradient-primary)' }}
                >
                  <div
                    className="absolute -right-8 -top-8 w-48 h-48 rounded-full opacity-[0.08]"
                    style={{ background: '#fff' }}
                  />
                  <div
                    className="absolute right-12 -bottom-10 w-32 h-32 rounded-full opacity-[0.08]"
                    style={{ background: '#fff' }}
                  />
                  <div className="relative z-10">
                    <p className="text-[11px] font-bold uppercase tracking-widest mb-2" style={{ color: 'rgba(255,255,255,0.6)' }}>
                      ✈ Hallo eSIM
                    </p>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug mb-2">
                      Stay connected anywhere in the world
                    </h3>
                    <p className="text-sm mb-5" style={{ color: 'rgba(255,255,255,0.72)' }}>
                      Instant activation · 150+ countries · No roaming fees
                    </p>
                    <a
                      href={MAIN_SITE}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:gap-3 hover:shadow-lg"
                      style={{ background: '#fff', color: 'var(--primary)' }}
                    >
                      <Zap className="h-4 w-4" fill="currentColor" />
                      Get eSIM Plans
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

              </article>
            </div>{/* end cột trái */}

            {/* ── Cột phải: TOC sticky từ ngang breadcrumb ── */}
            <aside className="hidden xl:block xl:w-72 flex-shrink-0 self-start sticky top-20">
              <TableOfContents html={post.content} />
            </aside>

          </div>{/* end xl:flex */}

          {/* ── Comments ── */}
          <CommentSection slug={post.slug} />

          {/* ── Related posts ── */}
          {relatedPosts.length > 0 && (
            <section className="mt-16 pt-10 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-start justify-between mb-6 sm:mb-8">
                <div>
                  <div className="section-tag">More Articles</div>
                  <h2 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--foreground)' }}>
                    Related Reading
                  </h2>
                </div>
                <Link
                  href={`/?page=1`}
                  className="flex items-center gap-1 text-sm font-medium transition-colors hover:text-primary mt-1"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  All posts
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {relatedPosts.map((p) => <PostCard key={p.id} post={p} />)}
              </div>
            </section>
          )}

        </div>
      </div>
    </>
  );
}
