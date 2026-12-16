import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Tag } from '@/components/ui/tag';
import { timelineEntries, type TimelineEntry } from '@/data/timeline';

const typeLabel: Record<TimelineEntry['type'], string> = {
  project: 'Project',
  education: 'Education',
  milestone: 'Milestone',
};

/**
 * Compliance Feature Panel — one hairline-framed record.
 *
 * A small ledger header (date + type), the title, the description, and the
 * tag strip. Panels stagger sideways down the page so the section reads as a
 * stack of certificates rather than a table.
 */
function CompliancePanel({
  entry,
  index,
}: {
  entry: TimelineEntry;
  index: number;
}) {
  const featured = Boolean(entry.featured);

  return (
    <li
      className={[
        'relative border border-border-subtle bg-bg-surface/70 p-8 backdrop-blur-[2px] transition-colors duration-200 hover:border-border-strong md:p-8',
        // Stagger: alternate panels step in from the right.
        index % 2 === 1 ? 'lg:ml-16' : '',
      ].join(' ')}
    >
      {/* Ledger header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
        <time
          dateTime={entry.date}
          className="font-mono text-[13px] leading-[1.45] text-text-primary tabular-nums"
        >
          {entry.date}
        </time>
        <span className="editorial-label">{typeLabel[entry.type]}</span>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-12">
        <div className="md:col-span-6">
          <h3 className="font-display text-[24px] font-normal leading-[1.18] text-text-primary">
            {entry.title}
          </h3>
          <p className="mt-2 text-[13px] leading-[1.45] text-text-tertiary">
            {entry.organization}
          </p>

          {entry.tags && entry.tags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {entry.tags.map((tag) => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-6">
          <p className="text-base leading-[1.63] text-text-secondary">{entry.description}</p>
        </div>
      </div>

      {/* Featured marker — the Lemon Signal dot is the only chromatic mark */}
      {featured && (
        <span
          className="absolute -right-px -top-px h-3 w-3 border-b border-l border-border-subtle"
          aria-hidden
        >
          <span className="absolute right-1 top-1 h-1 w-1 bg-ink" />
        </span>
      )}
    </li>
  );
}

/** Experience — staggered compliance panels over the warm band. */
export default function Timeline() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="motion-band relative isolate py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1920px] px-5 sm:px-8 lg:px-16">
        <SectionHeading
          label="Journey"
          title="Experience."
          description="A short record of what I have built and studied — projects, coursework, and the milestones in between."
          id="experience-heading"
          className="mb-12 md:mb-16"
        />

        <Reveal>
          <ol className="space-y-6">
            {timelineEntries.map((entry, i) => (
              <CompliancePanel key={`${entry.date}-${entry.title}`} entry={entry} index={i} />
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
