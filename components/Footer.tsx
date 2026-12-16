import Link from 'next/link';
import { SOCIAL_ICONS } from './Icons';
import { BrandMark } from '@/components/BrandMark';
import { BackToTop } from '@/components/ui/BackToTop';
import { NAV_LINKS, SOCIAL_LINKS } from '@/lib/seo';

/** Extra console destinations — a sitemap, not just the nav. */
const SITEMAP = [
  { label: 'About', href: '/#about' },
  { label: 'Skills', href: '/#skills' },
  { label: 'Projects', href: '/#projects' },
  { label: 'Services', href: '/#services' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Contact', href: '/#contact' },
];

export default function Footer() {
  return (
    <footer className="border-t border-border-subtle bg-bg-base">
      {/* ── Sitemap columns ── */}
      <div className="mx-auto max-w-[1920px] px-5 py-14 sm:px-8 md:py-16 lg:px-16">
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-4">
          {/* Brand + status */}
          <div className="col-span-2 md:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
              aria-label="Jobel Golde — Home"
            >
              <BrandMark className="h-7 w-6 text-accent-signal" />
              <span className="font-display text-base leading-none text-text-primary">
                Jobel Golde
              </span>
            </Link>

            <p className="mt-5 max-w-[22rem] font-mono text-[13px] leading-[1.63] text-text-secondary">
              Full-stack developer — building systems that stay boring under load.
            </p>

            {/* Status dot — the one Lemon Signal point in the footer */}
            <p className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase leading-[1.45] tracking-[var(--tracking-label)] text-text-tertiary">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-signal animate-signal-pulse" aria-hidden />
              Available for work
            </p>
          </div>

          {/* Sitemap */}
          <nav aria-label="Footer sitemap" className="flex flex-col">
            <p className="editorial-label mb-4">Sitemap</p>
            <ul className="space-y-2.5">
              {SITEMAP.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="inline-block min-h-6 py-0.5 font-mono text-[13px] leading-[1.45] text-text-secondary transition-colors duration-[180ms] hover:text-accent-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Main navigation */}
          <nav aria-label="Footer navigation" className="flex flex-col">
            <p className="editorial-label mb-4">Navigation</p>
            <ul className="space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="inline-block min-h-6 py-0.5 font-mono text-[13px] leading-[1.45] text-text-secondary transition-colors duration-[180ms] hover:text-accent-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Connect */}
          <div className="flex flex-col">
            <p className="editorial-label mb-4">Connect</p>
            <ul className="space-y-2.5">
              {SOCIAL_LINKS.map((link) => {
                const Icon = SOCIAL_ICONS[link.icon];
                return (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-6 items-center gap-2 py-0.5 font-mono text-[13px] leading-[1.45] text-text-secondary transition-colors duration-[180ms] hover:text-accent-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden />
                      {link.label}
                    </a>
                  </li>
                );
              })}
              <li>
                <a
                  href="mailto:jobelgolde45@gmail.com"
                  className="inline-block min-h-6 py-0.5 font-mono text-[13px] leading-[1.45] text-text-secondary transition-colors duration-[180ms] hover:text-accent-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
                >
                  Email
                </a>
              </li>
              <li>
                <a
                  href="/jobel-golde-resume.pdf"
                  download
                  className="inline-block min-h-6 py-0.5 font-mono text-[13px] leading-[1.45] text-text-secondary transition-colors duration-[180ms] hover:text-accent-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
                >
                  Résumé
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── Giant wordmark ── */}
      <div className="overflow-hidden border-t border-border-subtle">
        <p
          aria-hidden
          className="mx-auto max-w-[1920px] select-none px-5 py-6 font-display text-[clamp(3rem,13vw,11rem)] font-normal leading-[0.86] tracking-[-0.03em] text-text-primary sm:px-8 lg:px-16"
        >
          Jobel Golde
        </p>
      </div>

      {/* ── Bottom bar ── */}
      <div className="border-t border-border-subtle">
        <div className="mx-auto flex max-w-[1920px] flex-col items-center justify-between gap-2 px-5 py-5 font-mono text-[11px] uppercase tracking-[var(--tracking-label)] text-text-faint sm:flex-row sm:px-8 lg:px-16">
          <p>&copy; {new Date().getFullYear()} Jobel V. Golde. All rights reserved.</p>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
