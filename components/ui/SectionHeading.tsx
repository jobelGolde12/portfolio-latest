import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  /** Mono eyebrow label that sits in the left column. */
  label: string;
  title: ReactNode;
  /** One supporting sentence. Keep it short and concrete. */
  description?: string;
  className?: string;
}

/**
 * Standard section header: label in the left column, title and one lead
 * sentence on the right.
 *
 * Every section uses this, so heading size, weight, spacing and column widths
 * stay identical from section to section.
 */
export function SectionHeading({ label, title, description, className }: SectionHeadingProps) {
  return (
    <div className={cn('grid gap-6 lg:grid-cols-12', className)}>
      <div className="lg:col-span-4">
        <p className="editorial-label">{label}</p>
      </div>
      <div className="lg:col-span-8">
        <h2 className="section-title">{title}</h2>
        {description && <p className="section-lead mt-4 max-w-lg">{description}</p>}
      </div>
    </div>
  );
}
