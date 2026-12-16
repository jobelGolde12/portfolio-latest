import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { BracketTree } from '@/components/BracketTree';
import { buttonStyles } from '@/components/ui/button';
import { services } from '@/data/services';

/**
 * Services — a two-column spread.
 *
 * Left: the offer in words, one Lemon Block Button, one honest sentence.
 * Right: the Bracket Tree List — a hairline spine with a branch and a
 * square marker per line.
 */
export default function Services() {
  return (
    <section id="services" aria-labelledby="services-heading" className="py-24 md:py-32">
      <div className="mx-auto max-w-[1920px] px-5 sm:px-8 lg:px-16">
        <SectionHeading
          label="What I do"
          title="Services."
          description="From planning to deployment — how I can help, and what I keep running afterwards."
          id="services-heading"
          className="mb-12 md:mb-16"
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          {/* ── Left — the statement ── */}
          <Reveal className="lg:col-span-6 lg:pr-16">
            <h3 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-normal leading-[1.12] text-text-primary">
              <span className="text-accent-signal">Built</span> to be handed over.
            </h3>
            <p className="mt-6 max-w-lg text-base leading-[1.63] text-text-secondary">
              Every engagement ends with code someone else can read, a schema someone else can
              migrate, and a deployment someone else can restart. That handoff is part of the work,
              not an extra.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a href="#contact" className={buttonStyles('primary', 'md')}>
                Start a project
              </a>
              <a
                href="#projects"
                className="editorial-link group min-h-11 items-center py-3 font-mono text-[12px] font-bold uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
              >
                See the work
                <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">
                  →
                </span>
              </a>
            </div>
          </Reveal>

          {/* ── Right — the Bracket Tree ── */}
          <Reveal delay={0.08} className="lg:col-span-6">
            <div className="border border-border-subtle">
              <div className="flex items-center justify-between gap-4 border-b border-border-subtle px-6 py-3">
                <span className="editorial-label">Service index</span>
                <span className="font-mono text-[11px] leading-[1.45] text-text-tertiary">
                  {String(services.length).padStart(2, '0')} items
                </span>
              </div>

              <div className="p-6">
                <BracketTree
                  className="bracket-tree border-l border-border-subtle pl-0"
                  items={services.map((service) => service.title)}
                />

                <ul className="mt-8 space-y-5 border-t border-border-subtle pt-6">
                  {services.map((service) => (
                    <li key={service.title} className="grid gap-1">
                      <p className="font-display text-[16px] leading-[1.3] text-text-primary">
                        {service.title}
                      </p>
                      <p className="max-w-lg text-[13px] leading-[1.45] text-text-tertiary">
                        {service.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
