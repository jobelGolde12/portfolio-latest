import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Tag } from '@/components/ui/tag';
import { timelineEntries, type TimelineEntry } from '@/data/timeline';

const typeLabel: Record<TimelineEntry['type'], string> = {
  project: 'Project',
  education: 'Education',
  milestone: 'Milestone',
};

function EntryRow({ entry }: { entry: TimelineEntry }) {
  return (
    <li className="grid gap-x-10 gap-y-3 border-b border-border-subtle py-8 md:py-10 md:grid-cols-[6rem_1fr] lg:grid-cols-[8rem_20rem_1fr]">
      {/* Date gutter — no decorative timeline spine */}
      <time dateTime={entry.date} className="font-mono text-sm text-text-faint tabular-nums">
        {entry.date}
      </time>

      <div>
        <h3 className="text-lg font-medium tracking-[-0.01em] text-text-primary">
          {entry.title}
        </h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[13px] text-text-secondary">
          <span>{entry.organization}</span>
          <span aria-hidden>·</span>
          <span className="editorial-label" style={{ letterSpacing: '0.08em' }}>
            {typeLabel[entry.type]}
          </span>
        </p>

        {entry.tags && entry.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {entry.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>
        )}
      </div>

      <p className="max-w-md text-sm leading-[1.75] text-text-secondary">{entry.description}</p>
    </li>
  );
}

/** Experience — scannable rows, one reveal for the whole list. */
export default function Timeline() {
  return (
    <section id="experience" aria-labelledby="experience-heading" className="py-24 md:py-32">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <SectionHeading
          label="Journey"
          title={<span id="experience-heading">Experience.</span>}
          description="A short record of what I have built and studied — projects, coursework, and the milestones in between."
          className="mb-12 md:mb-16"
        />

        <Reveal>
          <ol className="border-t border-border-subtle">
            {timelineEntries.map((entry) => (
              <EntryRow key={`${entry.date}-${entry.title}`} entry={entry} />
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
