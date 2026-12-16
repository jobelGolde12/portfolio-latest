'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Menu, X, Search } from 'lucide-react';
import { GithubIcon } from '@/components/Icons';
import { BrandMark } from '@/components/BrandMark';
import { buttonStyles } from '@/components/ui/button';
import { NAV_LINKS } from '@/lib/seo';
import { cn } from '@/lib/utils';
import { DURATION, EASE_OUT } from '@/lib/motion';

const GITHUB_URL = 'https://github.com/jobelGolde12';

export default function Navbar({
  onCommandPaletteOpen,
}: {
  onCommandPaletteOpen?: () => void;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  /* ── Active section observer ─────────────────────────── */
  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.href.replace('/#', ''));
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveSection(id);
          }
        },
        { rootMargin: '-45% 0px -45% 0px' },
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  /* ── Keyboard shortcuts ──────────────────────────────── */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onCommandPaletteOpen?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCommandPaletteOpen]);

  const closeMenu = useCallback(() => {
    setMobileMenuOpen(false);
    toggleRef.current?.focus();
  }, []);

  /* ── Menu: Escape, focus entry, and focus trap ───────── */
  useEffect(() => {
    if (!mobileMenuOpen) return;

    // Move focus into the panel so keyboard users land inside it.
    const firstLink = panelRef.current?.querySelector<HTMLElement>('a');
    firstLink?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;

      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen, closeMenu]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="relative">
        {/* The header fades from Footer Obsidian to transparent over 116px. */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[116px]"
          style={{
            backgroundImage:
              'linear-gradient(rgb(2, 2, 2) 0%, rgba(2, 2, 2, 0.86) 58%, rgba(2, 2, 2, 0) 100%)',
          }}
          aria-hidden
        />

        <div className="pointer-events-auto relative">
          <div className="mx-auto flex h-16 max-w-[1920px] items-center justify-between gap-6 px-5 sm:px-8 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-16">
            {/* Wordmark */}
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2.5 rounded-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
              aria-label="Jobel Golde — Home"
            >
              <BrandMark className="h-6 w-5" />
              <span className="font-display text-[15px] leading-none tracking-normal text-text-primary">
                Jobel Golde
              </span>
            </Link>

            {/* Desktop nav — mono, uppercase, centred */}
            <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
              {NAV_LINKS.map((link) => {
                const sectionId = link.href.replace('/#', '');
                const isActive = activeSection === sectionId;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    aria-current={isActive ? 'location' : undefined}
                    className={cn(
                      'rounded-sm px-1 py-2 font-mono text-[13px] font-bold uppercase leading-[1] transition-colors duration-[180ms]',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base',
                      isActive
                        ? 'text-accent-signal'
                        : 'text-text-secondary hover:text-text-primary',
                    )}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Utility icons + Lemon Demo Button */}
            <div className="hidden items-center justify-end gap-4 md:flex">
              <button
                onClick={onCommandPaletteOpen}
                className="flex items-center gap-1.5 rounded-sm border border-border-subtle px-2 py-1 font-mono text-[11px] leading-[1.45] text-text-tertiary transition-colors duration-[180ms] hover:border-border-strong hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
                aria-label="Open command palette"
              >
                <Search className="h-3 w-3" aria-hidden />
                <span>⌘K</span>
              </button>

              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile (opens in new tab)"
                className="rounded-sm p-1 text-text-secondary transition-colors duration-[180ms] hover:text-accent-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
              >
                <GithubIcon className="h-4 w-4" />
              </a>

              <Link href="/#contact" className={buttonStyles('demo', 'sm')}>
                Contact
              </Link>
            </div>

            {/* Mobile controls */}
            <div className="flex items-center justify-end gap-1 md:hidden">
              <button
                onClick={onCommandPaletteOpen}
                className="rounded-sm p-2.5 text-text-secondary transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                aria-label="Open command palette"
              >
                <Search className="h-[18px] w-[18px]" aria-hidden />
              </button>
              <button
                ref={toggleRef}
                onClick={() => (mobileMenuOpen ? closeMenu() : setMobileMenuOpen(true))}
                className="rounded-sm p-2.5 text-text-primary transition-colors hover:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-menu"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile panel */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                id="mobile-menu"
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label="Navigation menu"
                initial={reduceMotion ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: DURATION.fast, ease: EASE_OUT }}
                className="border-y border-border-subtle bg-bg-base md:hidden"
              >
                <nav aria-label="Mobile navigation" className="space-y-1 px-5 py-4">
                  {NAV_LINKS.map((link) => {
                    const sectionId = link.href.replace('/#', '');
                    const isActive = activeSection === sectionId;
                    return (
                      <Link
                        key={link.name}
                        href={link.href}
                        onClick={closeMenu}
                        aria-current={isActive ? 'location' : undefined}
                        className={cn(
                          'flex min-h-11 items-center justify-between font-mono text-[13px] font-bold uppercase leading-[1] transition-colors',
                          isActive
                            ? 'text-accent-signal'
                            : 'text-text-secondary hover:text-text-primary',
                        )}
                      >
                        {link.name}
                        {isActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-accent-signal" aria-hidden />
                        )}
                      </Link>
                    );
                  })}
                  <div className="flex items-center gap-3 pt-3">
                    <a
                      href={GITHUB_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-sm border border-border-subtle font-mono text-[13px] font-bold uppercase text-text-primary transition-colors hover:border-border-strong"
                    >
                      <GithubIcon className="h-4 w-4" />
                      GitHub
                    </a>
                    <a
                      href="mailto:jobelgolde45@gmail.com"
                      onClick={closeMenu}
                      className="flex min-h-11 flex-1 items-center justify-center rounded-sm border border-ink bg-ink font-mono text-[13px] font-bold uppercase text-ink-contrast transition-colors hover:bg-white"
                    >
                      Email me
                    </a>
                  </div>
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
