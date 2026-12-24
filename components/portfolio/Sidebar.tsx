'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, FileDown, Search } from 'lucide-react';
import { SOCIAL_ICONS } from '@/components/Icons';
import { SOCIAL_LINKS, SITE_CONFIG } from '@/lib/seo';
import { cn } from '@/lib/utils';

export const SECTIONS = [
  { id: 'about', name: 'About' },
  { id: 'experience', name: 'Journey' },
  { id: 'projects', name: 'Projects' },
  { id: 'skills', name: 'Skills' },
  { id: 'contact', name: 'Contact' },
] as const;

function useActiveSection() {
  const [active, setActive] = useState<string>(SECTIONS[0].id);

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return active;
}

export function Sidebar({ onCommandPaletteOpen }: { onCommandPaletteOpen: () => void }) {
  const active = useActiveSection();

  return (
    <>
      {/* ── Mobile / tablet: sticky pill nav ── */}
      <nav
        aria-label="Section navigation"
        className="pill-scroll sticky top-0 z-40 -mx-6 mb-10 flex gap-2 overflow-x-auto border-b border-border-subtle bg-bg-overlay px-6 py-3 backdrop-blur-md md:-mx-12 md:px-12 lg:hidden"
      >
        {SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-current={active === s.id ? 'location' : undefined}
            className={cn(
              'shrink-0 rounded-full border px-4 py-2 font-mono text-xs font-medium transition-colors',
              active === s.id
                ? 'border-accent-signal bg-accent-soft text-accent-signal'
                : 'border-border-subtle text-text-secondary hover:text-text-primary',
            )}
          >
            {s.name}
          </a>
        ))}
      </nav>

      {/* ── Identity column ── */}
      <header className="lg:sticky lg:top-0 lg:flex lg:max-h-screen lg:w-[46%] lg:flex-col lg:justify-between lg:py-24">
        <div>
          <div className="flex items-center gap-4">
            <Image
              src="/profile.png"
              alt="Portrait of Jobel V. Golde"
              width={72}
              height={72}
              priority
              className="h-[72px] w-[72px] rounded-full border border-border-subtle object-cover"
            />
            <p className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-surface px-3 py-1.5 font-mono text-[11px] text-text-secondary">
              <span className="relative flex h-2 w-2" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-signal opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-signal" />
              </span>
              Open to new roles
            </p>
          </div>

          <h1 className="mt-8 text-4xl font-semibold tracking-tight text-text-primary sm:text-5xl">
            <Link href="/">{SITE_CONFIG.siteName.replace(' V.', '')}</Link>
          </h1>
          <p className="mt-3 text-lg font-medium text-text-primary sm:text-xl">
            Full-stack developer
          </p>
          <p className="mt-4 max-w-xs text-base leading-relaxed text-text-secondary">
            I build systems that stay boring under load — for schools, barangays and small teams.
          </p>

          {/* Desktop nav with growing line */}
          <nav aria-label="Section navigation" className="mt-16 hidden lg:block">
            <ul className="w-max space-y-1">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    aria-current={active === s.id ? 'location' : undefined}
                    className="nav-link group flex items-center gap-4 py-2.5 focus-visible:outline-none"
                  >
                    <span className="nav-line" aria-hidden />
                    <span
                      className={cn(
                        'font-mono text-xs font-medium uppercase tracking-[0.18em] transition-colors group-hover:text-text-primary group-focus-visible:text-text-primary',
                        active === s.id ? 'text-text-primary' : 'text-text-faint',
                      )}
                    >
                      {s.name}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3 lg:mt-0">
          {SOCIAL_LINKS.map((social) => {
            const Icon = SOCIAL_ICONS[social.icon];
            return (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${social.label} (opens in new tab)`}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle text-text-secondary transition-colors hover:border-accent-signal hover:text-accent-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
              >
                <Icon className="h-4 w-4" aria-hidden />
              </a>
            );
          })}
          <a
            href="/jobel-golde-resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-border-subtle px-4 font-mono text-xs font-medium text-text-primary transition-colors hover:border-accent-signal hover:text-accent-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden />
            Résumé
            <ArrowUpRight className="h-3 w-3" aria-hidden />
          </a>
          <button
            type="button"
            onClick={onCommandPaletteOpen}
            aria-label="Open command palette"
            className="hidden h-10 items-center gap-2 rounded-full border border-border-subtle px-3 font-mono text-[11px] text-text-tertiary transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink lg:inline-flex"
          >
            <Search className="h-3 w-3" aria-hidden />⌘K
          </button>
        </div>
      </header>
    </>
  );
}
