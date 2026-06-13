import Link from 'next/link';
import { Zap, Globe, Twitter, Facebook, Linkedin, ArrowUpRight } from 'lucide-react';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
const MAIN_SITE = process.env.NEXT_PUBLIC_MAIN_SITE_URL || '/';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-20 border-t" style={{ borderColor: 'var(--border)' }}>

      {/* ── Main grid ── */}
      <div
        className="border-b"
        style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">

            {/* Brand column */}
            <div className="lg:col-span-1">
              <Link href={`/blog`} className="inline-flex items-center gap-2.5 mb-4 group">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-primary-gradient shadow-sm
                               group-hover:scale-105 transition-transform duration-200">
                  <Zap className="h-4 w-4 text-white" fill="currentColor" />
                </div>
                <span className="text-lg font-bold text-gradient">Hallo Blog</span>
              </Link>
              <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--muted-foreground)' }}>
                Travel insights, destination guides, and eSIM connectivity tips for global explorers.
              </p>
              {/* Social icons */}
              <div className="flex items-center gap-2">
                {[
                  { href: MAIN_SITE, icon: Twitter, label: 'Twitter' },
                  { href: MAIN_SITE, icon: Facebook, label: 'Facebook' },
                  { href: MAIN_SITE, icon: Linkedin, label: 'LinkedIn' },
                ].map(({ href, icon: Icon, label }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="w-8 h-8 rounded-lg flex items-center justify-center border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
                    style={{
                      borderColor: 'var(--border)',
                      color: 'var(--muted-foreground)',
                      background: 'var(--background)',
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Navigation */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest mb-5"
                style={{ color: 'var(--foreground)' }}>
                Navigation
              </h4>
              <ul className="space-y-3">
                {[
                  { label: 'All Posts', href: `/`, internal: true },
                  { label: 'eSIM Store', href: MAIN_SITE, internal: false },
                  { label: 'Get eSIM Plans', href: MAIN_SITE, internal: false },
                ].map(({ label, href, internal }) => (
                  <li key={label}>
                    {internal ? (
                      <Link href={href}
                        className="text-sm transition-colors hover:text-primary flex items-center gap-1.5 group"
                        style={{ color: 'var(--muted-foreground)' }}>
                        {label}
                      </Link>
                    ) : (
                      <a href={href}
                        className="text-sm transition-colors hover:text-primary flex items-center gap-1.5 group"
                        style={{ color: 'var(--muted-foreground)' }}>
                        {label}
                        <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Topics */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest mb-5"
                style={{ color: 'var(--foreground)' }}>
                Topics
              </h4>
              <ul className="space-y-3">
                {[
                  { label: 'eSIM Guides',  slug: 'esim-guides' },
                  { label: 'Travel Tips',  slug: 'travel-tips' },
                  { label: 'Destinations', slug: 'destinations' },
                  { label: 'Connectivity', slug: 'connectivity' },
                  { label: 'Travel Hacks', slug: 'travel-hacks' },
                ].map(({ label, slug }) => (
                  <li key={label}>
                    <Link
                      href={`/category/${slug}`}
                      className="text-sm transition-colors hover:text-primary"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA column */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest mb-5"
                style={{ color: 'var(--foreground)' }}>
                Stay Connected
              </h4>
              <p className="text-sm mb-5 leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
                Get seamless global connectivity with Hallo eSIM — travel without limits.
              </p>
              <a
                href={MAIN_SITE}
                className="btn-primary w-full justify-center text-xs mb-3"
              >
                <Globe className="h-4 w-4" />
                Explore eSIM Plans
              </a>
              {/* Trust signals */}
              <div className="flex items-center gap-2 text-[10px]" style={{ color: 'var(--muted-foreground)' }}>
                <span className="flex items-center gap-1">
                  <span style={{ color: '#22c55e' }}>●</span>
                  Global coverage
                </span>
                <span>·</span>
                <span>Instant activation</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div style={{ background: 'var(--muted)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-safe">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
              © {year} Hallo.co · All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--muted-foreground)' }}>
              <a href={MAIN_SITE} className="hover:text-primary transition-colors">Privacy</a>
              <a href={MAIN_SITE} className="hover:text-primary transition-colors">Terms</a>
              <span>Built with ♥ for global travelers</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
