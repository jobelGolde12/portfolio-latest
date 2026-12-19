import { AnimatedHeadline } from '@/components/AnimatedHeadline';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  /** Mono eyebrow label that sits in the left column. */
  label: string;
  /** Section title. The first word carries the Lemon Signal accent. */
  title: string;
  /** How many leading words get the Lemon accent. Defaults to one. */
  accentWords?: number;
  /** One supporting sentence. Keep it short and concrete. */
  description?: string;
  /** id on the heading element — referenced by the section's aria-labelledby. */
  id?: string;
  className?: string;
}

/**
 * Standard section header: label in the left column, title and one lead
 * sentence on the right.
 *
 * Every section uses this, so heading size, weight, spacing and column widths
 * stay identical from section to section.
 */
export function SectionHeading({
  label,
  title,
  accentWords = 1,
  description,
  id,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('grid gap-6 lg:grid-cols-12', className)}>
      <div className="lg:col-span-4">
        <p className="editorial-label">{label}</p>
      </div>
      <div className="lg:col-span-8">
        <h2 id={id} className="section-title" aria-label={title}>
          <AnimatedHeadline text={title} accentWords={accentWords} labelOnly />
        </h2>
        {description && <p className="section-lead mt-5 max-w-xl">{description}</p>}
      </div>
    </div>
  );
}
