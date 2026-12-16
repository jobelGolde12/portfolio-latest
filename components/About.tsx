'use client';

import dynamic from 'next/dynamic';
import { Pill } from '@/components/ui/pill';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { aboutContent } from '@/data/about';

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false });

export default function About() {
  return (
    <section id="about" aria-labelledby="about-heading" className="py-24 md:py-32">
      <div className="mx-auto max-w-[1920px] px-5 sm:px-8 lg:px-16">
        <Reveal>
          <SectionHeading
            label="Profile"
            title="A developer who enjoys the unglamorous parts — the schema, the edge cases, the handoff."
            accentWords={2}
            id="about-heading"
          />
        </Reveal>

        <Reveal delay={0.06}>
          <div className="mt-10 grid gap-6 lg:mt-12 lg:grid-cols-12">
            <p className="max-w-2xl text-base leading-[1.63] text-text-secondary lg:col-span-8 lg:col-start-5">
              {aboutContent.summary}
            </p>
          </div>
        </Reveal>

        {/* Detail rows — editorial index */}
        <Reveal delay={0.1}>
          <div className="mt-16 grid gap-x-12 gap-y-10 border-t border-border-subtle pt-10 md:grid-cols-2 md:pt-12">
            <div>
              <p className="editorial-label mb-4">Education</p>
              <h3 className="font-display text-lg font-normal leading-[1.2] text-text-primary">
                {aboutContent.education.degree}
              </h3>
              <p className="mt-2 text-base leading-[1.63] text-text-secondary">
                {aboutContent.education.school}
              </p>
              <p className="mt-3 font-mono text-[11px] uppercase leading-[1.45] tracking-[var(--tracking-label)] text-text-tertiary">
                {aboutContent.education.year}
              </p>
            </div>

            <div className="space-y-8">
              <div>
                <p className="editorial-label mb-4">Languages</p>
                <div className="flex flex-wrap gap-2">
                  {aboutContent.languages.map((lang) => (
                    <Pill key={lang}>{lang}</Pill>
                  ))}
                </div>
              </div>
              <div>
                <p className="editorial-label mb-4">Interests</p>
                <div className="flex flex-wrap gap-2">
                  {aboutContent.interests.map((interest) => (
                    <Pill key={interest}>{interest}</Pill>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Location + map */}
        <Reveal delay={0.12}>
          <div className="mt-14">
            <p className="editorial-label mb-4">Based in</p>
            <p className="mb-6 text-base text-text-primary">{aboutContent.location}</p>
            <MapView />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
