'use client';

import { aboutContent } from '@/data/about';
import { projects } from '@/data/projects';
import { skillGroups } from '@/data/skills';
import { timelineEntries } from '@/data/timeline';
import { SOCIAL_LINKS } from '@/lib/seo';

const EMAIL = 'jobelgolde45@gmail.com';

/**
 * Shown only when WebGL is unavailable or the scene throws.
 * The text keeps the portfolio readable without the 3D layer.
 */
export default function FallbackPanel({ reason }: { reason: 'webgl' | 'error' }) {
  return (
    <div className="fixed inset-0 z-30 overflow-y-auto bg-black px-5 py-10 text-text-secondary sm:px-10">
      <div className="mx-auto w-full max-w-3xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-text-tertiary">
          Jobel Golde · Interactive portfolio
        </p>

        <h1 className="mt-6 font-display text-[clamp(1.8rem,5vw,2.6rem)] leading-[1.1] text-white">
          {reason === 'webgl' ? 'This browser cannot show the 3D scene' : 'The 3D scene could not be loaded'}
          <span className="text-ink">.</span>
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed">
          {reason === 'webgl'
            ? 'WebGL is not available here. You can refresh with hardware acceleration turned on, or read the text version below.'
            : 'Something stopped the scene from starting. Refresh the page to try again, or read the text version below.'}
        </p>

        <section className="mt-10 border-t border-white/15 pt-6">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.26em] text-ink">About</h2>
          <p className="mt-3 text-[15px] leading-relaxed">{aboutContent.summary}</p>
          <p className="mt-3 text-[13px] text-text-tertiary">
            {aboutContent.education.degree}, {aboutContent.education.school} ({aboutContent.education.year})
            <br />
            {aboutContent.location}
          </p>
        </section>

        <section className="mt-8 border-t border-white/15 pt-6">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.26em] text-ink">Skills</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {skillGroups.map((group) => (
              <li key={group.id} className="text-[13px] leading-relaxed">
                <span className="text-white">{group.title}: </span>
                {group.skills.map((skill) => skill.name).join(', ')}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-8 border-t border-white/15 pt-6">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.26em] text-ink">Projects</h2>
          <ul className="mt-3 space-y-3">
            {projects.slice(0, 5).map((project) => (
              <li key={project.slug} className="text-[13px] leading-relaxed">
                <span className="text-white">{project.title}</span> — {project.tagline}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-8 border-t border-white/15 pt-6">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.26em] text-ink">Experience</h2>
          <ul className="mt-3 space-y-2">
            {timelineEntries.map((entry) => (
              <li key={entry.title} className="text-[13px] leading-relaxed">
                <span className="text-white">
                  {entry.date} — {entry.title}
                </span>
                , {entry.organization}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-8 border-t border-white/15 pt-6">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.26em] text-ink">Contact</h2>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[13px]">
            <a className="text-white underline decoration-white/30 underline-offset-4" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.href}
                className="text-white underline decoration-white/30 underline-offset-4"
                href={link.href}
                target="_blank"
                rel="noreferrer noopener"
              >
                {link.label}
              </a>
            ))}
          </div>
        </section>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-10 border border-white/25 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-white transition-colors hover:border-ink hover:text-ink"
        >
          Refresh the page
        </button>
      </div>
    </div>
  );
}
