'use client';
import { useEffect, useState } from 'react';
import { List, X, BookOpen } from 'lucide-react';

interface Heading { id: string; text: string; level: number; }

/* ─── shared TOC list ─────────────────────────────────────────── */
function TocList({
  headings,
  active,
  onScroll,
}: {
  headings: Heading[];
  active: string;
  onScroll: (id: string) => void;
}) {
  return (
    <nav aria-label="Table of contents" className="space-y-0.5">
      {headings.map((h) => {
        const isActive = active === h.id;
        const indentPx = h.level === 3 ? 16 : h.level === 4 ? 32 : 0;
        return (
          <button
            key={h.id}
            onClick={() => onScroll(h.id)}
            className={`w-full text-left py-2 pr-3 rounded-lg text-sm leading-snug transition-all duration-150 ${
              isActive ? 'font-semibold' : 'font-normal hover:bg-muted'
            }`}
            style={{
              paddingLeft: `${12 + indentPx}px`,
              color: isActive ? 'var(--primary-dark)' : 'var(--muted-foreground)',
              background: isActive
                ? 'color-mix(in srgb, var(--primary) 10%, transparent)'
                : undefined,
              borderLeft: `2px solid ${isActive ? 'var(--primary)' : 'transparent'}`,
            }}
          >
            {h.text}
          </button>
        );
      })}
    </nav>
  );
}

/* ─── main component ──────────────────────────────────────────── */
export default function TableOfContents({ html }: { html: string }) {
  const [headings, setHeadings]     = useState<Heading[]>([]);
  const [active, setActive]         = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showFab, setShowFab]       = useState(false);

  // Two-phase mount for CSS enter-animation
  const [mounted, setMounted]       = useState(false); // DOM presence
  const [visible, setVisible]       = useState(false); // CSS visible

  /* ── extract headings ── */
  useEffect(() => {
    const article = document.getElementById('article-content');
    if (!article) return;
    const els = article.querySelectorAll<HTMLElement>('h1,h2,h3,h4');
    const items: Heading[] = [];
    els.forEach((el, i) => {
      if (!el.id) el.id = `heading-${i}`;
      items.push({ id: el.id, text: el.textContent ?? '', level: parseInt(el.tagName[1]) });
    });
    setHeadings(items);
  }, [html]);

  /* ── IntersectionObserver for active heading ── */
  useEffect(() => {
    if (headings.length === 0) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting);
        if (vis.length > 0) setActive(vis[0].target.id);
      },
      { rootMargin: '-80px 0px -70% 0px' },
    );
    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [headings]);

  /* ── show FAB once user scrolls past the article header (~80px) ── */
  useEffect(() => {
    const onScroll = () => setShowFab(window.scrollY > 80);
    onScroll(); // check immediately in case page loads mid-scroll
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ── lock body scroll when modal open ── */
  useEffect(() => {
    document.body.style.overflow = mounted ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mounted]);

  /* ── ESC to close ── */
  useEffect(() => {
    if (!mounted) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeModal(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mounted]); // eslint-disable-line react-hooks/exhaustive-deps

  if (headings.length < 2) return null;

  const activeHeading = headings.find((h) => h.id === active);

  function scrollToHeading(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function openModal() {
    setMounted(true);
    // Double rAF → element is in DOM before CSS transition fires
    requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
  }

  function closeModal() {
    setVisible(false);
    setTimeout(() => setMounted(false), 320);
  }

  function handleItemClick(id: string) {
    scrollToHeading(id);
    closeModal();
  }

  /* ══════════════════════════════════════════════════════════════ */
  return (
    <>
      {/* ── XL+ Sidebar (unchanged behaviour) ───────────────────── */}
      <div
        className="rounded-2xl p-5"
        style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
      >
        <button
          className="flex items-center justify-between w-full mb-3"
          onClick={() => setSidebarOpen((v) => !v)}
        >
          <span className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
            <List className="h-4 w-4" style={{ color: 'var(--primary)' }} />
            Table of Contents
          </span>
          <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
            {sidebarOpen ? '▲' : '▼'}
          </span>
        </button>
        {sidebarOpen && (
          <div className="max-h-[60vh] overflow-y-auto custom-scrollbar pr-1">
            <TocList headings={headings} active={active} onScroll={scrollToHeading} />
          </div>
        )}
      </div>

      {/* ── Mobile / Tablet FAB ──────────────────────────────────── */}
      <div
        className={`xl:hidden fixed right-4 sm:right-6 z-40
                    transition-all duration-300 ease-out
                    ${showFab && !mounted
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-3 pointer-events-none'
                    }`}
        style={{ bottom: 'max(24px, env(safe-area-inset-bottom, 0px) + 12px)' }}
      >
        <button
          onClick={openModal}
          aria-label="Open table of contents"
          className="group relative flex items-center gap-2 rounded-2xl text-white
                     active:scale-95 transition-transform duration-150 overflow-hidden"
          style={{
            background: 'var(--gradient-primary)',
            boxShadow: '0 4px 24px color-mix(in srgb, var(--primary) 45%, transparent)',
            padding: '10px 16px',
          }}
        >
          {/* Shimmer overlay on hover */}
          <span
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.12), transparent)' }}
          />
          <List className="relative h-4 w-4 flex-shrink-0" />
          <span className="relative text-xs font-semibold tracking-wide">
            Contents
          </span>
          {activeHeading && (
            <span
              className="relative hidden md:inline max-w-[130px] truncate text-[11px]
                         text-white/70 font-normal border-l border-white/25 pl-2 ml-0.5"
            >
              {activeHeading.text}
            </span>
          )}
        </button>
      </div>

      {/* ── Modal (backdrop + bottom sheet) ─────────────────────── */}
      {mounted && (
        <>
          {/* Backdrop */}
          <div
            onClick={closeModal}
            className={`xl:hidden fixed inset-0 z-50 transition-opacity duration-300
                        ${visible ? 'opacity-100' : 'opacity-0'}`}
            style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
          />

          {/* Bottom sheet */}
          <div
            className={`xl:hidden fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl
                        transition-transform duration-[320ms]
                        ${visible ? 'translate-y-0' : 'translate-y-full'}`}
            style={{
              background: 'var(--background)',
              boxShadow: '0 -12px 60px rgba(0,0,0,0.18)',
              maxHeight: '78vh',
              display: 'flex',
              flexDirection: 'column',
              transitionTimingFunction: visible
                ? 'cubic-bezier(0.32, 0.72, 0, 1)'   // spring-in
                : 'cubic-bezier(0.4, 0, 1, 1)',         // ease-in out
            }}
          >
            {/* ── Drag handle ── */}
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1 rounded-full" style={{ background: 'var(--border)' }} />
            </div>

            {/* ── Sheet header ── */}
            <div
              className="flex items-center justify-between px-5 py-3 flex-shrink-0 border-b"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'color-mix(in srgb, var(--primary) 12%, transparent)' }}
                >
                  <BookOpen className="h-4 w-4" style={{ color: 'var(--primary)' }} />
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight" style={{ color: 'var(--foreground)' }}>
                    Table of Contents
                  </p>
                  <p className="text-xs leading-tight" style={{ color: 'var(--muted-foreground)' }}>
                    {headings.length} sections · tap to jump
                  </p>
                </div>
              </div>

              <button
                onClick={closeModal}
                aria-label="Close table of contents"
                className="w-9 h-9 rounded-full flex items-center justify-center
                           transition-colors hover:bg-muted active:bg-muted flex-shrink-0"
                style={{ color: 'var(--muted-foreground)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* ── Current section indicator ── */}
            {activeHeading && (
              <div
                className="px-5 py-2.5 flex-shrink-0 border-b flex items-center gap-2"
                style={{
                  borderColor: 'var(--border)',
                  background: 'color-mix(in srgb, var(--primary) 5%, transparent)',
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0 animate-pulse-dot"
                  style={{ background: 'var(--primary)' }}
                />
                <span className="text-xs font-medium truncate" style={{ color: 'var(--primary-dark)' }}>
                  Reading: {activeHeading.text}
                </span>
              </div>
            )}

            {/* ── TOC list ── */}
            <div className="flex-1 overflow-y-auto px-3 py-3 custom-scrollbar">
              <TocList
                headings={headings}
                active={active}
                onScroll={handleItemClick}
              />
            </div>

            {/* ── iOS safe-area bottom padding ── */}
            <div
              className="flex-shrink-0"
              style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)' }}
            />
          </div>
        </>
      )}
    </>
  );
}
