import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { skillGroups, LEVEL_LABELS } from '@/data/skills';

/**
 * Skills — grouped rows, not a wall of badges.
 *
 * Server component: only the reveal wrapper is client-side.
 */
export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className="py-24 md:py-32">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <SectionHeading
          label="Capabilities"
          title={<span id="skills-heading">Skills.</span>}
          description="The stack I use day to day — full-stack web, with a foundation in systems and networking."
          className="mb-12 md:mb-14"
        />

        <Reveal>
          <div className="border-t border-border-subtle">
            {skillGroups.map((group, i) => (
              <div
                key={group.id}
                className="grid gap-x-10 gap-y-4 border-b border-border-subtle py-8 md:grid-cols-[11rem_15rem_1fr] md:py-9"
              >
                <h3 className="text-base font-medium text-text-primary">
                  <span className="mr-3 font-mono text-xs text-text-faint" aria-hidden>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {group.title}
                </h3>

                <p className="text-sm leading-[1.65] text-text-secondary">{group.description}</p>

                <ul className="flex flex-wrap gap-2" aria-label={`${group.title} skills`}>
                  {group.skills.map((skill) => (
                    <li
                      key={skill.name}
                      className="inline-flex items-center border border-border-subtle bg-bg-base px-2.5 py-1 text-[13px] text-text-primary transition-colors duration-200 hover:border-border-strong"
                      title={`${skill.name} — ${LEVEL_LABELS[skill.level]}`}
                    >
                      {skill.name}
                      <span className="sr-only"> ({LEVEL_LABELS[skill.level]})</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
