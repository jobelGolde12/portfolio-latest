'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log client-side errors for diagnostics.
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <p className="editorial-label text-danger">Something went wrong</p>
      <h1 className="mt-6 font-display text-[clamp(1.75rem,4vw,2.5rem)] font-normal leading-[1.12] text-text-primary">
        This page hit an error
      </h1>
      <p className="mt-6 max-w-md text-base leading-[1.63] text-text-secondary">
        An unexpected error occurred while rendering this page. Try again — or
        head back to the homepage.
      </p>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-[42px] items-center rounded-sm border border-ink bg-ink px-6 font-ui text-[12px] font-medium text-on-ink transition-colors duration-[180ms] hover:border-white hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex h-[42px] items-center rounded-sm border border-text-primary bg-transparent px-6 font-ui text-[12px] font-medium text-text-primary transition-colors duration-[180ms] hover:bg-bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
        >
          Back home
        </Link>
      </div>
    </div>
  );
}
