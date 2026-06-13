'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  Menu, X, Globe, User, LogOut, ChevronDown,
  ShoppingBag, BookOpen, HelpCircle, Headphones, Gift, Sun, Moon,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const MAIN_SITE = process.env.NEXT_PUBLIC_MAIN_SITE_URL ?? '';
const API_URL   = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

const NAV_LINK = 'px-3 py-2 text-sm font-semibold dark:text-white/90 text-foreground/90 hover:text-teal-500 dark:hover:text-teal-400 transition-all duration-200 cursor-pointer';

/* ── Theme toggle ────────────────────────────────────────────── */
function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try { localStorage.setItem('theme', next ? 'dark' : 'light'); } catch {}
  };
  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      className="flex items-center justify-center w-8 h-8 rounded-full hover:dark:bg-white/10 hover:bg-black/5 transition-colors"
    >
      {dark
        ? <Sun  className="h-4 w-4 dark:text-white/80 text-foreground/70" />
        : <Moon className="h-4 w-4 dark:text-white/80 text-foreground/70" />}
    </button>
  );
}

/* ── Shared avatar ───────────────────────────────────────────── */
function UserAvatar({ name, size = 'sm' }: { name: string; size?: 'sm' | 'md' }) {
  const dim = size === 'md' ? 'w-9 h-9 text-sm' : 'w-8 h-8 text-xs';
  return (
    <span className={`inline-flex items-center justify-center ${dim} rounded-full bg-gradient-to-br from-teal-500 to-teal-600 text-white font-bold flex-shrink-0 select-none`}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

/* ── Click-outside hook ──────────────────────────────────────── */
function useClickOutside(cb: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const cbRef = useRef(cb);
  cbRef.current = cb;
  useEffect(() => {
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) cbRef.current(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  return ref;
}

/* ── Desktop dropdown ────────────────────────────────────────── */
function NavDropdown({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useClickOutside(close);
  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(v => !v)}
        className={`flex items-center gap-1 ${NAV_LINK} group`}
      >
        {label}
        <ChevronDown className={`h-4 w-4 dark:text-white/70 transition-transform duration-200 group-hover:rotate-180 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-2 w-52 rounded-xl border dark:border-border/50 border-border/50 dark:bg-background/95 bg-white/95 backdrop-blur-lg shadow-lg overflow-hidden z-50">
          <div onClick={() => setOpen(false)}>{children}</div>
        </div>
      )}
    </div>
  );
}

const ITEM = 'flex items-center gap-2.5 px-3 py-2.5 text-sm dark:text-gray-200 text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer w-full text-left';

/* ── User dropdown ───────────────────────────────────────────── */
function UserMenu({ user, onLogout }: { user: { name: string | null; email: string }; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useClickOutside(close);
  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-1.5 rounded-full p-1 transition-colors hover:dark:bg-white/10 hover:bg-black/5"
      >
        <UserAvatar name={user.name || user.email} />
        <ChevronDown className={`h-3.5 w-3.5 dark:text-white/70 text-gray-500 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border dark:border-gray-800 border-gray-200 dark:bg-gray-900 bg-white shadow-lg overflow-hidden z-50">
          <div className="px-3 py-2 border-b dark:border-gray-800 border-gray-200">
            <p className="text-sm font-medium dark:text-gray-100 text-gray-900 truncate">{user.name || user.email}</p>
            <p className="text-xs dark:text-gray-400 text-gray-500 truncate">{user.email}</p>
          </div>
          <div className="py-1">
            <a href={`${MAIN_SITE}/account/profile`} onClick={() => setOpen(false)} className={ITEM}>
              <User className="h-4 w-4 text-gray-500 flex-shrink-0" />Profile
            </a>
            <a href={`${MAIN_SITE}/account/orders`} onClick={() => setOpen(false)} className={ITEM}>
              <ShoppingBag className="h-4 w-4 text-gray-500 flex-shrink-0" />My Orders
            </a>
          </div>
          <div className="border-t dark:border-gray-800 border-gray-200 py-1">
            <button onClick={onLogout} className={`${ITEM} text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20`}>
              <LogOut className="h-4 w-4 flex-shrink-0" />Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Main Header ─────────────────────────────────────────────── */
export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled]     = useState(false);
  const { user, loading: userLoading, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const close = () => setMobileOpen(false);
    window.addEventListener('resize', close);
    return () => window.removeEventListener('resize', close);
  }, []);

  async function handleLogout() {
    await logout();
    window.location.reload();
  }

  const loginUrl = `${API_URL}/login?redirect=${encodeURIComponent(
    typeof window !== 'undefined' ? window.location.href : '',
  )}`;

  return (
    <header
      className={`
        fixed top-0 left-0 right-0 z-50 transition-all duration-300 backdrop-blur-sm
        ${scrolled
          ? 'dark:bg-background/95 bg-white/95 dark:bg-black/95 shadow-sm border-b dark:border-border/50 border-border/50'
          : 'bg-transparent backdrop-blur-sm'
        }
      `}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 sm:h-16 md:h-18 items-center justify-between gap-2 sm:gap-4">

          {/* ── Logo → main site home ── */}
          <a href={`${MAIN_SITE}/`} className="flex-shrink-0">
            <div className="flex items-center gap-1.5 sm:gap-2 cursor-pointer transition-all duration-200 hover:scale-105 group">
              <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center transition-transform duration-200 group-hover:rotate-12">
                <Globe className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white" />
              </div>
              <span className="font-bold text-base sm:text-lg dark:text-white text-foreground">
              Hallo<span className="text-teal-500">Blog</span>
              </span>
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
                Blog
              </span>
            </div>
          </a>

          {/* ── Desktop nav — mirrors esim-master structure ── */}
          <nav className="hidden xl:flex items-center gap-1 font-bold">

            <Link href="/" className={`flex items-center gap-1.5 ${NAV_LINK}`}>
              <BookOpen className="h-3.5 w-3.5" />Blog
            </Link>

            <a href={`${MAIN_SITE}/what-is-esim`} className={NAV_LINK}>
              What is eSIM
            </a>

            <a href={`${MAIN_SITE}/about-us`} className={NAV_LINK}>
              About Us
            </a>

            <NavDropdown label="Resources">
              <div className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider dark:text-gray-500 text-gray-400">
                eSIM Store
              </div>
              <a href={`${MAIN_SITE}/account/support`} className={ITEM}>
                <Headphones className="h-4 w-4 text-teal-500 flex-shrink-0" />Support Ticket
              </a>
              <a href={`${MAIN_SITE}/faq`} className={ITEM}>
                <HelpCircle className="h-4 w-4 text-teal-500 flex-shrink-0" />FAQs
              </a>
              <a href={`${MAIN_SITE}/gift-cards`} className={ITEM}>
                <Gift className="h-4 w-4 text-teal-500 flex-shrink-0" />Gift Cards
              </a>
            </NavDropdown>

            <a href={`${MAIN_SITE}/supported-devices`} className={NAV_LINK}>
              Supported Devices
            </a>
          </nav>

          {/* ── Right controls ── */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">

            <div className="hidden sm:block">
              <ThemeToggle />
            </div>

            {/* See packs CTA — matches esim-master exactly */}
            <a
              href={`${MAIN_SITE}/destinations`}
              className="hidden md:flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white rounded-full px-3 sm:px-4 md:px-5 py-1.5 sm:py-2 transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl whitespace-nowrap"
            >
              See packs
            </a>

            {/* Auth — desktop */}
            {!userLoading && !user && (
              <a
                href={loginUrl}
                className="hidden md:flex items-center gap-2 text-xs sm:text-sm font-medium dark:text-white/90 text-foreground/90 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 border dark:border-white/20 border-border/30 hover:dark:border-white/40 hover:border-foreground/30 hover:dark:bg-white/10 hover:bg-black/5 backdrop-blur-sm transition-all duration-200"
              >
                <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" />Sign In
              </a>
            )}
            {!userLoading && user && (
              <div className="hidden md:block">
                <UserMenu user={user} onLogout={handleLogout} />
              </div>
            )}

            {/* Mobile toggle */}
            <button
              onClick={() => setMobileOpen(v => !v)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg transition-all duration-200 hover:dark:bg-white/10 hover:bg-black/5 dark:text-white text-foreground"
            >
              <span className={`block transition-all duration-200 ${mobileOpen ? 'rotate-90 scale-90' : ''}`}>
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </span>
            </button>
          </div>
        </div>

        {/* ── Mobile drawer ── */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-out ${
            mobileOpen ? 'max-h-[85vh] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
          }`}
        >
          <nav className="border-t dark:border-white/20 border-gray-200 py-3 bg-background overflow-y-auto max-h-[80vh]">

            {/* Auth info */}
            {!userLoading && user && (
              <div className="px-2 pb-3 mb-2 border-b dark:border-white/10 border-gray-100">
                <div className="flex items-center gap-3 px-3 py-2">
                  <UserAvatar name={user.name || user.email} size="md" />
                  <div>
                    <p className="text-sm font-medium dark:text-white text-foreground">{user.name || user.email}</p>
                    <p className="text-xs dark:text-gray-400 text-gray-500">{user.email}</p>
                  </div>
                </div>
                <a href={`${MAIN_SITE}/account/profile`} onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md dark:text-white/90 text-foreground/90 hover:bg-black/5 dark:hover:bg-white/10 transition-all">
                  <User className="h-4 w-4" />Profile
                </a>
                <a href={`${MAIN_SITE}/account/orders`} onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md dark:text-white/90 text-foreground/90 hover:bg-black/5 dark:hover:bg-white/10 transition-all">
                  <ShoppingBag className="h-4 w-4" />My Orders
                </a>
              </div>
            )}

            {/* Blog section */}
            <div className="px-2 pb-2 mb-1">
              <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider dark:text-gray-500 text-gray-400">Blog</p>
              <Link href="/" onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md dark:text-white/90 text-foreground/90 hover:text-teal-500 hover:bg-black/5 dark:hover:bg-white/10 transition-all">
                <BookOpen className="h-4 w-4" />All Posts
              </Link>
            </div>

            {/* eSIM Store section */}
            <div className="px-2 pb-2 mb-1 border-t dark:border-white/10 border-gray-100 pt-2">
              <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider dark:text-gray-500 text-gray-400">eSIM Store</p>
              <a href={`${MAIN_SITE}/destinations`} onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md dark:text-white/90 text-foreground/90 hover:text-teal-500 hover:bg-black/5 dark:hover:bg-white/10 transition-all">
                <Globe className="h-4 w-4" />eSIM Plans
              </a>
              <a href={`${MAIN_SITE}/what-is-esim`} onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md dark:text-white/90 text-foreground/90 hover:text-teal-500 hover:bg-black/5 dark:hover:bg-white/10 transition-all">
                <HelpCircle className="h-4 w-4" />What is eSIM?
              </a>
              <a href={`${MAIN_SITE}/faq`} onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md dark:text-white/90 text-foreground/90 hover:text-teal-500 hover:bg-black/5 dark:hover:bg-white/10 transition-all">
                <HelpCircle className="h-4 w-4" />FAQs
              </a>
              <a href={`${MAIN_SITE}/gift-cards`} onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md dark:text-white/90 text-foreground/90 hover:text-teal-500 hover:bg-black/5 dark:hover:bg-white/10 transition-all">
                <Gift className="h-4 w-4" />Gift Cards
              </a>
              <a href={`${MAIN_SITE}/account/support`} onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md dark:text-white/90 text-foreground/90 hover:text-teal-500 hover:bg-black/5 dark:hover:bg-white/10 transition-all">
                <Headphones className="h-4 w-4" />Support
              </a>
            </div>

            {/* Resources accordion */}
            <div className="px-2 pb-2 border-t dark:border-white/10 border-gray-100 pt-2">
              <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider dark:text-gray-500 text-gray-400">More</p>
              <a href={`${MAIN_SITE}/about-us`} onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md dark:text-white/90 text-foreground/90 hover:bg-black/5 dark:hover:bg-white/10 transition-all">
                About Us
              </a>
              <a href={`${MAIN_SITE}/supported-devices`} onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md dark:text-white/90 text-foreground/90 hover:bg-black/5 dark:hover:bg-white/10 transition-all">
                Supported Devices
              </a>
            </div>

            {/* Settings + Auth */}
            <div className="px-5 pt-3 pb-4 space-y-2 border-t dark:border-white/10 border-gray-100 mt-1">
              <div className="flex items-center justify-between py-1">
                <span className="text-sm font-medium dark:text-white/90 text-foreground/90">Theme</span>
                <ThemeToggle />
              </div>
              {!userLoading && !user && (
                <>
                  <a href={loginUrl} onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full text-sm font-medium border dark:border-white/20 border-gray-300 dark:text-white/90 text-foreground/90 hover:border-teal-500 hover:text-teal-500 transition-all">
                    <User className="h-4 w-4" />Sign In
                  </a>
                  <a href={`${MAIN_SITE}/destinations`}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full text-sm font-semibold bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white shadow-sm transition-all">
                    See packs
                  </a>
                </>
              )}
              {!userLoading && user && (
                <button onClick={async () => { setMobileOpen(false); await handleLogout(); }}
                  className="flex w-full items-center justify-center gap-2 py-2.5 rounded-full text-sm font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
                  <LogOut className="h-4 w-4" />Sign Out
                </button>
              )}
            </div>

          </nav>
        </div>
      </div>
    </header>
  );
}
