import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { AnimatedHeadline } from '@/components/AnimatedHeadline';
import { themes } from '@/data/themes';

export const metadata: Metadata = {
  title: 'Themes',
  description:
    'Website themes I designed and deployed — short details and links to each live site.',
};

export default function ThemesPage() {
  return (
    <div className="mx-auto max-w-[1920px] px-5 pb-24 pt-28 sm:px-8 sm:pt-32 lg:px-16">
      {/* Back */}
      <Link
        href="/#projects"
        className="editorial-label inline-flex min-h-11 items-center gap-2 rounded-sm transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        All projects
      </Link>

      {/* Header */}
      <div className="mb-12 mt-6 md:mb-16">
        <p className="editorial-label">Design work</p>
        <h1 aria-label="Themes." className="hifi-display mt-5">
          <AnimatedHeadline text="Themes." labelOnly delay={0} stagger={40} />
        </h1>
        <p className="section-lead mt-6 max-w-lg">
          Website themes I designed and deployed. Each one is live — open it and
          look around.
        </p>
      </div>

      {/* Theme list */}
      <div className="border-t border-border-subtle">
        {themes.map((theme) => (
          <article
            key={theme.slug}
            className="grid gap-x-12 gap-y-8 border-b border-border-subtle py-10 md:py-14 lg:grid-cols-12 lg:items-center"
          >
            <div className="lg:col-span-7">
              <a
                href={theme.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group block overflow-hidden rounded-sm border border-border-subtle bg-bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
                aria-label={`Open ${theme.name} live website (opens in new tab)`}
              >
                <div className="relative aspect-video w-full">
                  <Image
                    src={theme.image}
                    alt={`${theme.name} — theme preview`}
                    fill
                    sizes="(max-width: 1024px) 92vw, 720px"
                    className="object-cover"
                  />
                </div>
              </a>
            </div>

            <div className="lg:col-span-5">
              <p className="editorial-label mb-3">{theme.kind}</p>
              <h2 className="font-display text-[24px] font-normal leading-[1.18] text-text-primary md:text-[32px]">
                {theme.name}
              </h2>
              <p className="mt-4 max-w-md text-base leading-[1.63] text-text-secondary">
                {theme.description}
              </p>

              <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Built with">
                {theme.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-sm border border-border-subtle px-2 py-0.5 font-mono text-[11px] leading-[1.45] text-text-secondary"
                  >
                    {tag}
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a
                  href={theme.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-[42px] items-center gap-2 rounded-sm border border-ink bg-ink px-6 font-ui text-[12px] font-medium text-on-ink transition-colors duration-[180ms] hover:border-white hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
                >
                  Visit live website
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </a>
                {theme.repoUrl && (
                  <a
                    href={theme.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link group min-h-11 items-center py-2 font-mono text-[12px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
                  >
                    View source ↗
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
