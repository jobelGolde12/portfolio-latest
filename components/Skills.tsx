import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { CapabilityDiagram } from '@/components/CapabilityDiagram';
import { skillGroups, LEVEL_LABELS } from '@/data/skills';

/**
 * Skills — the Atomic Capability Grid.
 *
 * Six cells share one ruled frame (hairlines only, no gaps between borders),
 * each carrying a 1px line diagram with lemon nodes. Levels stay honest and
 * stay out of the visual system: the label is a tooltip, never a bar.
 */
export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className="py-24 md:py-32">
      <div className="mx-auto max-w-[1920px] px-5 sm:px-8 lg:px-16">
        <SectionHeading
          label="Capabilities"
          title="Skills."
          description="The stack I use day to day — full-stack web, with a foundation in systems and networking."
          id="skills-heading"
          className="mb-12 md:mb-16"
        />

        <Reveal>
          {/* One frame, six cells — the shared border creates the grid */}
          <div className="grid border border-border-subtle md:grid-cols-2 lg:grid-cols-3">
            {skillGroups.map((group, i) => (
              <article
                key={group.id}
                className="group relative flex flex-col border-b border-border-subtle p-8 transition-colors duration-200 hover:bg-bg-surface [&:nth-last-child(-n+3)]:border-b-0 md:p-8 lg:border-b lg:[&:nth-last-child(-n+3)]:border-b lg:[&:nth-last-child(-n+2)]:border-b-0"
              >
                {/* Index + diagram */}
                <div className="flex items-start justify-between gap-4">
                  <span className="font-mono text-[11px] leading-[1.45] text-text-tertiary" aria-hidden>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <CapabilityDiagram
                    variant={group.id}
                    className="h-[88px] w-[128px] opacity-80 transition-opacity duration-200 group-hover:opacity-100"
                  />
                </div>

                <h3 className="mt-6 font-display text-[20px] font-normal leading-[1.2] text-text-primary">
                  {group.title}
                </h3>
                <p className="mt-2 text-[13px] leading-[1.45] text-text-tertiary">
                  {group.description}
                </p>

                <ul
                  className="mt-6 flex flex-wrap gap-1.5"
                  aria-label={`${group.title} skills`}
                >
                  {group.skills.map((skill) => (
                    <li
                      key={skill.name}
                      className="inline-flex items-center border border-border-subtle px-2.5 py-1 text-[13px] leading-[1.45] text-text-secondary transition-colors duration-200 hover:border-ink hover:text-accent-signal"
                      title={`${skill.name} — ${LEVEL_LABELS[skill.level]}`}
                    >
                      {skill.name}
                      <span className="sr-only"> ({LEVEL_LABELS[skill.level]})</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
