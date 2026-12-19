import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { AnimatedHeadline } from '@/components/AnimatedHeadline';
import { posts } from '@/data/posts';
import { formatDate } from '@/lib/format';

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Notes on building things — Laravel, Vue.js, React, and the lessons in between.',
};

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-[1920px] px-5 pb-24 pt-28 sm:px-8 sm:pt-32 lg:px-16">
      {/* Header */}
      <div className="mb-12 md:mb-16">
        <p className="editorial-label">Writing</p>
        <h1 aria-label="Blog" className="hifi-display mt-5">
          <AnimatedHeadline text="Blog" labelOnly delay={0} stagger={40} />
        </h1>
        <p className="section-lead mt-6 max-w-lg">
          Notes on building things — the decisions, trade-offs, and lessons that
          don&apos;t fit in a project card.
        </p>
      </div>

      {/* Posts — index rows */}
      <ul className="border-t border-border-subtle">
        {posts.map((post) => (
          <li key={post.slug} className="border-b border-border-subtle">
            <Link
              href={`/blog/${post.slug}`}
              className="group grid gap-x-10 gap-y-3 py-8 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink md:grid-cols-[9rem_1fr_auto] md:py-10"
            >
              <time
                dateTime={post.date}
                className="pt-1 font-mono text-[11px] leading-[1.45] text-text-tertiary tabular-nums"
              >
                {formatDate(post.date)}
              </time>
              <div>
                <h2 className="font-display text-[24px] font-normal leading-[1.18] text-text-primary transition-colors group-hover:text-accent-signal">
                  {post.title}
                </h2>
                <p className="mt-2 max-w-xl text-base leading-[1.63] text-text-secondary">
                  {post.excerpt}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-sm border border-border-subtle px-2 py-0.5 font-mono text-[11px] leading-[1.45] text-text-secondary"
                    >
                      {tag}
                    </span>
                  ))}
                  <span className="px-1 py-0.5 font-mono text-[11px] leading-[1.45] text-text-faint">
                    {post.readMinutes} min read
                  </span>
                </div>
              </div>
              <span className="hidden items-start pt-1 md:flex" aria-hidden>
                <ArrowUpRight className="h-4 w-4 text-text-tertiary transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-signal" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
