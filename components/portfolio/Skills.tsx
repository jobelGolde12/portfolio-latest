import { skillGroups, LEVEL_LABELS } from '@/data/skills';
import { services } from '@/data/services';
import { Section } from './Section';

export default function Skills() {
  return (
    <Section id="skills" label="Skills" index={4}>
      <div className="space-y-8">
        {skillGroups.map((group) => (
          <div key={group.id}>
            <h3 className="font-medium text-text-primary">{group.title}</h3>
            <p className="mt-1 text-sm text-text-tertiary">{group.description}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {group.skills.map((s) => (
                <li
                  key={s.name}
                  title={LEVEL_LABELS[s.level]}
                  className="rounded-full border border-border-subtle bg-bg-surface px-3 py-1 font-mono text-xs text-text-secondary transition-colors hover:border-accent-signal hover:text-accent-signal"
                >
                  {s.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h3 className="mb-6 mt-16 font-mono text-[11px] uppercase tracking-[0.18em] text-text-tertiary">
        What I can build for you
      </h3>
      <ul className="grid gap-4 sm:grid-cols-2">
        {services.map(({ icon: Icon, title, description }) => (
          <li
            key={title}
            className="rounded-xl border border-border-subtle bg-bg-surface/60 p-5 transition-colors hover:border-border-strong"
          >
            <Icon className="h-5 w-5 text-accent-signal" aria-hidden />
            <h4 className="mt-3 font-medium text-text-primary">{title}</h4>
            <p className="mt-1.5 text-sm leading-normal text-text-secondary">{description}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
