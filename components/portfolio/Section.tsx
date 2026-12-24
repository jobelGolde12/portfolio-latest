import type { ReactNode } from 'react';
import { Reveal } from '@/components/ui/Reveal';

interface SectionProps {
  id: string;
  /** Visible label on small screens; screen-reader heading everywhere. */
  label: string;
  /** Kept for call-site order; sections are not a numbered sequence. */
  index?: number;
  children: ReactNode;
}

/**
 * One content section in the right-hand column.
 * Below `lg` it shows a numbered eyebrow; on `lg` the sidebar nav takes over,
 * so the heading stays in the DOM for assistive tech only.
 */
export function Section({ id, label, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="mb-24 scroll-mt-20 md:mb-32 lg:mb-36 lg:scroll-mt-24"
    >
      <h2
        id={`${id}-heading`}
        className="mb-6 font-mono text-xs font-medium uppercase tracking-[0.18em] text-text-primary lg:sr-only"
      >
        {label}
      </h2>
      <Reveal>{children}</Reveal>
    </section>
  );
}
