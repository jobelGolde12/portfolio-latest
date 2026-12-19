import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { AnimatedHeadline } from '@/components/AnimatedHeadline';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <p className="editorial-label">404 — page not found</p>
      <h1
        aria-label="Nothing here."
        className="mt-6 font-display text-[clamp(3rem,12vw,7rem)] font-normal leading-[0.96] tracking-normal text-text-primary"
      >
        <AnimatedHeadline text="Nothing here." accentWords={1} labelOnly delay={0} stagger={24} />
      </h1>
      <p className="mt-6 max-w-md text-base leading-[1.63] text-text-secondary">
        The page you&apos;re looking for doesn&apos;t exist — but the portfolio is
        one click away.
      </p>

      <Link
        href="/"
        className="mt-10 inline-flex h-[42px] items-center gap-2 rounded-sm border border-ink bg-ink px-6 font-ui text-[12px] font-medium text-on-ink transition-colors duration-[180ms] hover:border-white hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Back home
      </Link>
    </div>
  );
}
