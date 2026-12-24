import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { projects, type Project } from '@/data/projects';
import { Section } from './Section';
import { Chip } from './Chip';

function Thumb({ project }: { project: Project }) {
  if (!project.image) {
    return (
      <div
        aria-hidden
        className="flex aspect-video w-full items-center justify-center rounded-lg border border-border-subtle bg-gradient-to-br from-bg-surface-2 to-bg-surface font-mono text-2xl font-semibold text-text-faint sm:col-span-2"
      >
        {project.title.slice(0, 2)}
      </div>
    );
  }
  return (
    <Image
      src={project.image}
      alt={`${project.title} screenshot`}
      width={400}
      height={225}
      sizes="(max-width: 640px) 92vw, 200px"
      unoptimized={project.image.endsWith('.svg')}
      className="aspect-video w-full rounded-lg border border-border-subtle object-cover object-top sm:order-1 sm:col-span-2 sm:translate-y-1"
    />
  );
}

function ProjectItem({ project }: { project: Project }) {
  const href = project.links.demo ?? project.links.repo;
  return (
    <li className="mb-12 last:mb-0">
      <div className="group relative grid gap-4 pb-1 transition-all sm:grid-cols-8 sm:gap-8 md:gap-4 lg:hover:!opacity-100 lg:group-hover/list:opacity-50">
        <div className="absolute -inset-x-4 -inset-y-4 z-0 hidden rounded-xl transition motion-reduce:transition-none lg:-inset-x-6 lg:block lg:group-hover:bg-bg-surface/60 lg:group-hover:ring-1 lg:group-hover:ring-border-subtle" />
        <div className="z-10 sm:order-2 sm:col-span-6">
          <h3 className="font-medium leading-snug text-text-primary">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-baseline gap-1 transition-colors group-hover:text-accent-signal focus-visible:text-accent-signal focus-visible:outline-none"
              >
                {/* Stretched link: the whole card is clickable */}
                <span className="absolute -inset-x-4 -inset-y-4 hidden rounded-xl sm:block lg:-inset-x-6" />
                <span>
                  {project.title}
                  <ArrowUpRight
                    className="ml-1 inline-block h-4 w-4 shrink-0 translate-y-px transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-1 motion-reduce:transition-none"
                    aria-hidden
                  />
                  <span className="sr-only"> (opens in new tab)</span>
                </span>
              </a>
            ) : (
              project.title
            )}
          </h3>
          <p className="mt-1 text-sm text-text-tertiary">{project.tagline}</p>
          <p className="mt-2 text-sm leading-normal text-text-secondary">{project.description}</p>
          {project.stack && project.stack.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Built with">
              {project.stack.map((t) => (
                <Chip key={t}>{t}</Chip>
              ))}
            </ul>
          )}
        </div>
        <Thumb project={project} />
      </div>
    </li>
  );
}

export default function Projects() {
  return (
    <Section id="projects" label="Projects" index={3}>
      <ul className="group/list">
        {projects.map((p) => (
          <ProjectItem key={p.slug} project={p} />
        ))}
      </ul>
      <Link
        href="/themes"
        className="group mt-12 inline-flex items-center gap-2 font-medium text-text-primary transition-colors hover:text-accent-signal focus-visible:text-accent-signal focus-visible:outline-none"
      >
        <span className="border-b border-transparent pb-px group-hover:border-accent-signal">
          View website themes
        </span>
        <ArrowRight
          className="h-4 w-4 transition-transform group-hover:translate-x-2 motion-reduce:transition-none"
          aria-hidden
        />
      </Link>
    </Section>
  );
}
