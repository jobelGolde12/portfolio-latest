import { Pill } from '@/components/ui/pill';
import { aboutContent } from '@/data/about';
import { Section } from './Section';

export default function About() {
  return (
    <Section id="about" label="About" index={1}>
      <div className="space-y-4 text-base leading-relaxed text-text-secondary">
        <p>{aboutContent.summary}</p>
      </div>

      <dl className="mt-10 grid gap-8 border-t border-border-subtle pt-8 sm:grid-cols-2">
        <div>
          <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-text-tertiary">
            Education
          </dt>
          <dd className="mt-3">
            <p className="font-medium text-text-primary">{aboutContent.education.degree}</p>
            <p className="mt-1 text-sm text-text-secondary">{aboutContent.education.school}</p>
            <p className="mt-1 font-mono text-xs text-text-tertiary">
              {aboutContent.education.year}
            </p>
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-text-tertiary">
            Based in
          </dt>
          <dd className="mt-3 text-text-primary">{aboutContent.location}</dd>
          <dt className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-text-tertiary">
            Languages
          </dt>
          <dd className="mt-3 flex flex-wrap gap-2">
            {aboutContent.languages.map((l) => (
              <Pill key={l}>{l}</Pill>
            ))}
          </dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-wrap gap-2" aria-label="Interests">
        {aboutContent.interests.map((i) => (
          <Pill key={i}>{i}</Pill>
        ))}
      </div>
    </Section>
  );
}
