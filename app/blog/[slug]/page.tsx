import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { AnimatedHeadline } from '@/components/AnimatedHeadline';
import { getPost, posts, type PostBlock } from '@/data/posts';
import { formatDate } from '@/lib/format';

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
    },
  };
}

function Block({ block }: { block: PostBlock }) {
  switch (block.type) {
    case 'h2':
      return (
        <h2 className="mt-14 mb-5 font-display text-[24px] font-normal leading-[1.18] text-text-primary">
          {block.text}
        </h2>
      );
    case 'ul':
      return (
        <ul className="my-7 space-y-3 border-l border-border-subtle pl-6">
          {block.items?.map((item) => (
            <li
              key={item}
              className="relative text-base leading-[1.63] text-text-secondary before:absolute before:-left-[31px] before:top-[0.72em] before:h-1.5 before:w-1.5 before:bg-accent-signal before:content-['']"
            >
              {item}
            </li>
          ))}
        </ul>
      );
    case 'code':
      return (
        <pre className="my-7 overflow-x-auto rounded-sm border border-code-border bg-code-bg p-5 font-mono text-[13px] leading-[1.63] text-text-primary">
          <code>{block.code}</code>
        </pre>
      );
    default:
      return <p className="my-5 text-base leading-[1.63] text-text-secondary">{block.text}</p>;
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-[720px] px-5 pb-24 pt-28 sm:px-8 sm:pt-32">
      {/* Back */}
      <Link
        href="/blog"
        className="editorial-label inline-flex min-h-11 items-center gap-2 rounded-sm transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        All posts
      </Link>

      {/* Header */}
      <header className="mt-8">
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] leading-[1.45] text-text-tertiary">
          <time dateTime={post.date}>{formatDate(post.date, { month: 'long' })}</time>
          <span aria-hidden>·</span>
          <span>{post.readMinutes} min read</span>
        </div>
        <h1
          aria-label={post.title}
          className="mt-5 font-display text-[clamp(1.75rem,4vw,2.5rem)] font-normal leading-[1.12] text-text-primary"
        >
          <AnimatedHeadline text={post.title} accentWords={1} labelOnly delay={0} stagger={14} />
        </h1>
        <div className="mt-6 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-sm border border-border-subtle px-2 py-0.5 font-mono text-[11px] leading-[1.45] text-text-secondary"
            >
              {tag}
            </span>
          ))}
        </div>
      </header>

      {/* Body */}
      <div className="mt-10 border-t border-border-subtle pt-8">
        {post.blocks.map((block, i) => (
          <Block key={i} block={block} />
        ))}
      </div>
    </article>
  );
}
