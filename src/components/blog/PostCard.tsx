import Image from 'next/image';
import Link from 'next/link';
import { Calendar, Clock, Eye, ArrowRight } from 'lucide-react';
import type { BlogPost } from '@/lib/types';
import { getImageUrl, formatDate, estimateReadingTime } from '@/lib/api';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

interface Props {
  post: BlogPost;
  featured?: boolean;
  variant?: 'card' | 'large' | 'compact';
}

function AuthorAvatar({ name, size = 'sm' }: { name: string; size?: 'sm' | 'md' }) {
  const dim = size === 'md' ? 'w-8 h-8 text-sm' : 'w-6 h-6 text-[10px]';
  return (
    <span
      className={`inline-flex items-center justify-center ${dim} rounded-full text-white font-bold flex-shrink-0`}
      style={{ background: 'var(--gradient-primary)' }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export default function PostCard({ post, featured = false, variant = 'card' }: Props) {
  const imageUrl = getImageUrl(post.featuredImage);
  const readTime = estimateReadingTime(post.content);
  const postHref = post.slug ? `/${post.slug}` : `/`;
  const category = post.categories[0];

  /* ══════════════════════════════════════════════════
     FEATURED / HERO card — full-width magazine banner
     ══════════════════════════════════════════════════ */
  if (featured) {
    return (
      <article className="group relative overflow-hidden rounded-3xl shadow-xl"
        style={{ height: 'clamp(400px, 50vw, 560px)' }}>

        {/* Background image — NOT inside <a> to avoid invalid HTML */}
        {imageUrl ? (
          <Image
            src={imageUrl} alt={post.title} fill priority sizes="100vw"
            className="object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out pointer-events-none"
          />
        ) : (
          <div className="absolute inset-0 bg-primary-gradient pointer-events-none" />
        )}

        {/* Layered gradients for depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/5 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent pointer-events-none" />

        {/* Full-cover link at z-0 — no children */}
        <Link href={postHref} className="absolute inset-0 z-0" aria-label={post.title} />

        {/* ── Content overlay ── */}
        <div className="absolute inset-0 z-10 flex flex-col justify-between p-6 sm:p-8 lg:p-10 pointer-events-none">

          {/* Top: Featured badge */}
          <div className="flex items-start justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest"
              style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.25)', color: 'rgba(255,255,255,0.9)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse-dot" />
              Featured
            </span>
            {category && (
              <Link
                href={`/category/${category.slug}`}
                className="px-3 py-1 text-xs font-semibold rounded-full text-white transition-opacity hover:opacity-80 pointer-events-auto"
                style={{ background: 'var(--gradient-primary)' }}
              >
                {category.name}
              </Link>
            )}
          </div>

          {/* Bottom: Title + meta + CTA */}
          <div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight
                           line-clamp-3 mb-3 drop-shadow-sm group-hover:opacity-95 transition-opacity">
              {post.title}
            </h2>
            {post.excerpt && (
              <p className="text-white/70 text-sm sm:text-base line-clamp-2 mb-5 max-w-2xl leading-relaxed">
                {post.excerpt}
              </p>
            )}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              {/* Author + meta */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-white/70">
                {post.author && (
                  <div className="flex items-center gap-2">
                    <AuthorAvatar name={post.author.name} size="md" />
                    <span className="font-semibold text-white text-sm">{post.author.name}</span>
                  </div>
                )}
                <time dateTime={post.publishedAt ?? undefined} className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />{formatDate(post.publishedAt)}
                </time>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />{readTime} min
                </span>
              </div>
              {/* CTA */}
              <Link
                href={postHref}
                className="pointer-events-auto self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold
                           transition-all duration-200 hover:gap-2.5"
                style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', color: 'white' }}
              >
                Read Story
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  /* ══════════════════════════════════════════════════
     LARGE card (Card2 style) — editorial feature card
     ══════════════════════════════════════════════════ */
  if (variant === 'large') {
    return (
      <article
        className="group flex flex-col h-full rounded-3xl overflow-hidden border transition-all duration-300"
        style={{ background: 'var(--card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-card)' }}
      >
        {/* Image — wrapper is <div>, never <Link>, to avoid <div> inside <a> */}
        <div className="relative flex-shrink-0 overflow-hidden pointer-events-none" style={{ aspectRatio: '16/10' }}>
          <Link href={postHref} className="absolute inset-0 z-0 pointer-events-auto" aria-label={post.title} />
          {imageUrl ? (
            <>
              <Image
                src={imageUrl} alt={post.title} fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />
              {/* Subtle hover overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center"
              style={{ background: 'color-mix(in srgb, var(--primary) 8%, var(--muted))' }}>
              <span className="text-6xl font-black opacity-10" style={{ color: 'var(--primary)' }}>
                {post.title[0]}
              </span>
            </div>
          )}
          {category && (
            <div className="absolute top-3.5 left-3.5 z-10 pointer-events-auto">
              <Link href={`/category/${category.slug}`} className="badge-primary text-[10px] shadow-sm">
                {category.name}
              </Link>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex flex-col flex-1 p-5 sm:p-6">
          {/* Author + date */}
          <div className="flex items-center gap-2 text-xs mb-3.5" style={{ color: 'var(--muted-foreground)' }}>
            {post.author && (
              <>
                <AuthorAvatar name={post.author.name} />
                <span className="font-medium" style={{ color: 'var(--foreground)' }}>{post.author.name}</span>
                <span>·</span>
              </>
            )}
            <time dateTime={post.publishedAt ?? undefined} className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />{formatDate(post.publishedAt)}
            </time>
          </div>

          {/* Title */}
          <Link href={postHref} className="group/title mb-3">
            <h2 className="text-lg sm:text-xl font-bold leading-snug line-clamp-2 transition-colors
                           group-hover/title:text-primary"
              style={{ color: 'var(--foreground)' }}>
              {post.title}
            </h2>
          </Link>

          {/* Excerpt */}
          {post.excerpt && (
            <p className="text-sm leading-relaxed line-clamp-2 mb-4 flex-1"
              style={{ color: 'var(--muted-foreground)' }}>
              {post.excerpt}
            </p>
          )}

          {/* Stats */}
          <div className="flex items-center justify-between pt-3.5 border-t text-xs mt-auto"
            style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}>
            <span className="flex items-center gap-1.5 font-medium">
              <Clock className="h-3 w-3" />{readTime} min read
            </span>
            {post.viewCount > 0 && (
              <span className="flex items-center gap-1.5">
                <Eye className="h-3 w-3" />{post.viewCount.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </article>
    );
  }

  /* ══════════════════════════════════════════════════
     COMPACT card (Card6 style) — horizontal layout
     ══════════════════════════════════════════════════ */
  if (variant === 'compact') {
    return (
      <article
        className="group relative flex flex-row items-stretch gap-3.5 p-3.5 rounded-2xl border
                   transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
        style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
      >
        {/* Full-cover link */}
        <Link href={postHref} className="absolute inset-0 z-0 rounded-2xl" aria-label={post.title} />

        {/* Left: Text */}
        <div className="flex flex-col flex-grow min-w-0 justify-center space-y-1.5">
          {category && (
            <Link href={`/category/${category.slug}`} className="badge-primary text-[10px] self-start relative z-10">
              {category.name}
            </Link>
          )}
          <h3
            className="text-sm font-semibold leading-snug line-clamp-2 transition-colors group-hover:text-primary"
            style={{ color: 'var(--foreground)' }}
          >
            <Link href={postHref} className="relative z-10">{post.title}</Link>
          </h3>
          <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--muted-foreground)' }}>
            {post.author && (
              <>
                <span className="font-medium truncate max-w-[80px]" style={{ color: 'var(--foreground)' }}>
                  {post.author.name}
                </span>
                <span>·</span>
              </>
            )}
            <span className="flex items-center gap-1 flex-shrink-0">
              <Clock className="h-3 w-3" />{readTime}m
            </span>
          </div>
        </div>

        {/* Right: Image */}
        {imageUrl && (
          <Link
            href={postHref}
            className="relative flex-shrink-0 rounded-xl overflow-hidden z-10"
            style={{ width: '90px', aspectRatio: '1' }}
          >
            <Image src={imageUrl} alt={post.title} fill sizes="90px"
              className="object-cover group-hover:scale-105 transition-transform duration-500" />
          </Link>
        )}
      </article>
    );
  }

  /* ══════════════════════════════════════════════════
     REGULAR card (Card11 style) — default grid card
     ══════════════════════════════════════════════════ */
  return (
    <article
      className="group relative flex flex-col rounded-2xl overflow-hidden border transition-all duration-300
                 hover:-translate-y-1 card-grid-item min-w-0"
      style={{
        background: 'var(--card)',
        borderColor: 'var(--border)',
      }}
    >
      {/* Full-cover accessible link */}
      <Link href={postHref} className="absolute inset-0 z-0" aria-label={post.title} />

      {/* Image */}
      <div className="relative flex-shrink-0 overflow-hidden pointer-events-none" style={{ aspectRatio: '4/3' }}>
        {imageUrl ? (
          <>
            <Image
              src={imageUrl} alt={post.title} fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            />
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent
                            opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center"
            style={{ background: 'color-mix(in srgb, var(--primary) 8%, var(--muted))' }}>
            <span className="text-5xl font-black opacity-10" style={{ color: 'var(--primary)' }}>
              {post.title[0]}
            </span>
          </div>
        )}
        {/* Category badges */}
        <div className="absolute top-3 left-3 right-3 flex flex-wrap gap-1 z-10 pointer-events-auto">
          {post.categories.slice(0, 2).map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="badge-primary text-[10px] relative z-10 shadow-sm"
            >
              {cat.name}
            </Link>
          ))}
        </div>
        {/* Read arrow on hover */}
        <div className="absolute bottom-3 right-3 z-10 opacity-0 group-hover:opacity-100
                        translate-x-2 group-hover:translate-x-0 transition-all duration-300 pointer-events-none">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold text-white"
            style={{ background: 'var(--gradient-primary)' }}>
            Read <ArrowRight className="h-2.5 w-2.5" />
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 space-y-2.5">
        {/* Author + date */}
        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--muted-foreground)' }}>
          {post.author ? (
            <div className="flex items-center gap-1.5 relative z-10">
              <AuthorAvatar name={post.author.name} />
              <span className="font-medium truncate max-w-[100px]" style={{ color: 'var(--foreground)' }}>
                {post.author.name}
              </span>
            </div>
          ) : null}
          {post.author && <span>·</span>}
          <time dateTime={post.publishedAt ?? undefined} className="truncate">{formatDate(post.publishedAt)}</time>
        </div>

        {/* Title */}
        <h2
          className="text-sm font-semibold leading-snug line-clamp-2 transition-colors group-hover:text-primary relative z-10"
          style={{ color: 'var(--foreground)' }}
        >
          <Link href={postHref} className="relative z-10">{post.title}</Link>
        </h2>

        {/* Stats */}
        <div className="flex items-center justify-between text-xs mt-auto pt-1"
          style={{ color: 'var(--muted-foreground)' }}>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />{readTime} min read
          </span>
          {post.viewCount > 0 && (
            <span className="flex items-center gap-1">
              <Eye className="h-3 w-3" />{post.viewCount.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
