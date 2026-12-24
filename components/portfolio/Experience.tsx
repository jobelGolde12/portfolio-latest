import { timelineEntries } from '@/data/timeline';
import { Section } from './Section';
import { Chip } from './Chip';

export default function Experience() {
  return (
    <Section id="experience" label="Journey" index={2}>
      <ol className="group/list">
        {timelineEntries.map((entry) => (
          <li key={`${entry.date}-${entry.title}`} className="mb-12 last:mb-0">
            <div className="group relative grid gap-2 pb-1 transition-all sm:grid-cols-8 sm:gap-8 md:gap-4 lg:hover:!opacity-100 lg:group-hover/list:opacity-50">
              <div className="absolute -inset-x-4 -inset-y-4 z-0 hidden rounded-xl transition motion-reduce:transition-none lg:-inset-x-6 lg:block lg:group-hover:bg-bg-surface/60 lg:group-hover:ring-1 lg:group-hover:ring-border-subtle" />
              <p className="z-10 mt-1 font-mono text-xs font-medium uppercase tracking-wide text-text-tertiary sm:col-span-2">
                {entry.date}
              </p>
              <div className="z-10 sm:col-span-6">
                <h3 className="font-medium leading-snug text-text-primary">
                  {entry.title}
                  <span className="text-text-tertiary"> · {entry.organization}</span>
                </h3>
                <p className="mt-2 text-sm leading-normal text-text-secondary">
                  {entry.description}
                </p>
                {entry.tags && (
                  <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
                    {entry.tags.map((t) => (
                      <Chip key={t}>{t}</Chip>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
