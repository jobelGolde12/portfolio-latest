import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ProjectPreview } from '@/components/ProjectPreview';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { JsonPayloadPanel } from '@/components/JsonPayloadPanel';
import { projects, type Project } from '@/data/projects';
import { themes } from '@/data/themes';

/* ─── Project row — alternating smoked-glass wells ─────── */

function ProjectRow({ project, index }: { project: Project; index: number }) {
  const mediaFirst = index % 2 === 0;
  const primary = project.links.demo
    ? { href: project.links.demo, label: 'View website' }
    : { href: project.links.repo!, label: 'View source' };
  const secondary = project.links.demo
    ? project.links.repo && { href: project.links.repo, label: 'Source' }
    : undefined;

  return (
    <article className="group grid gap-x-12 gap-y-8 border-b border-border-subtle py-10 md:py-14 lg:grid-cols-12 lg:items-center">
      {/* Media well */}
      <div className={`lg:col-span-7 ${mediaFirst ? '' : 'lg:order-2'}`}>
        <ProjectPreview project={project} />
      </div>

      {/* Text */}
      <div className="lg:col-span-5">
        <p className="editorial-label mb-3">
          {String(index + 1).padStart(2, '0')} · {project.tagline}
        </p>
        <h3 className="font-display text-[24px] font-normal leading-[1.18] text-text-primary md:text-[32px]">
          {project.title}
        </h3>

        <p className="mt-4 max-w-md text-base leading-[1.63] text-text-secondary">
          {project.description}
        </p>

        {project.stack && project.stack.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Built with">
            {project.stack.map((tech) => (
              <li
                key={tech}
                className="border border-border-subtle px-2 py-0.5 font-mono text-[11px] leading-[1.45] text-text-secondary"
              >
                {tech}
              </li>
            ))}
          </ul>
        )}

        {/* Primary action + optional secondary link */}
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a
            href={primary.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[42px] items-center gap-2 rounded-sm border border-ink bg-ink px-6 font-ui text-[12px] font-semibold uppercase text-on-ink transition-colors duration-[180ms] hover:border-white hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
          >
            {primary.label}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
          {secondary && (
            <a
              href={secondary.href}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link group min-h-11 items-center py-2 font-mono text-[12px] font-bold uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
            >
              {secondary.label} ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/* ─── Section ──────────────────────────────────────────── */

export default function Projects() {
  const payload = [
    { key: 'total', value: String(projects.length) },
    { key: 'first', value: projects[0].title },
    { key: 'stack', value: 'Laravel · Vue.js · React' },
    { key: 'status', value: 'live' },
  ];

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="motion-band relative isolate py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1920px] px-5 sm:px-8 lg:px-16">
        <SectionHeading
          label="Selected work"
          title="Projects."
          description={`${projects.length} products I have shipped — what each one does, who it is for, and where to try it.`}
          id="projects-heading"
          className="mb-12 md:mb-16"
        />

        <Reveal>
          <div className="border-t border-border-subtle">
            {projects.map((project, i) => (
              <ProjectRow key={project.slug} project={project} index={i} />
            ))}

            {/* Themes — link to the themes page at the bottom of Projects */}
            <Link
              href="/themes"
              className="group grid gap-x-12 gap-y-8 py-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink md:py-14 lg:grid-cols-12 lg:items-center"
            >
              <div className="lg:col-span-7">
                <div className="relative overflow-hidden rounded-sm border border-border-subtle bg-bg-surface">
                  <div className="relative w-full pb-[56.25%]">
                    <Image
                      src={themes[0].image}
                      alt={`${themes[0].name} — theme preview`}
                      fill
                      sizes="(max-width: 1024px) 92vw, 720px"
                      className="object-cover transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-[1.015]"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <p className="editorial-label mb-3">Design work</p>
                <h3 className="font-display text-[24px] font-normal leading-[1.18] text-text-primary md:text-[32px]">
                  Themes
                </h3>
                <p className="mt-4 max-w-md text-base leading-[1.63] text-text-secondary">
                  Website themes I designed and deployed. Open the page to see the theme details
                  and visit the live site.
                </p>
                <span className="editorial-link group/link mt-6 inline-flex items-center gap-2 font-mono text-[12px] font-bold uppercase">
                  Explore themes
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5"
                    aria-hidden
                  />
                </span>
              </div>
            </Link>
          </div>
        </Reveal>

        {/* ── JSON Payload Panel — the projects endpoint, as data ── */}
        <Reveal delay={0.08}>
          <div className="mt-14 grid gap-6 md:mt-16 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="editorial-label mb-3">Payload</p>
              <p className="max-w-sm text-base leading-[1.63] text-text-secondary">
                Every project on this page comes from one typed list. The console below reads the
                same source.
              </p>
            </div>
            <div className="lg:col-span-8">
              <JsonPayloadPanel
                method="GET"
                path="/projects"
                status="200 OK"
                entries={payload}
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
