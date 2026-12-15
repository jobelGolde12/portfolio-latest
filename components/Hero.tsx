import Image from 'next/image';
import { ArrowRight, MapPin } from 'lucide-react';

const techStack = ['Laravel', 'React', 'Next.js', 'Vue.js', 'TypeScript', 'MySQL'];

/** Staggered page entrance. CSS only — the hero renders without JavaScript. */
const delay = (ms: number) => ({ '--rise-delay': `${ms}ms` }) as React.CSSProperties;

export default function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden pt-28 pb-16 sm:pt-32 lg:flex lg:min-h-[92vh] lg:items-center lg:pt-24 lg:pb-20"
    >
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-12">
        {/* ── Left — typography (columns 1–7) ── */}
        <div className="flex flex-col items-start lg:col-span-7">
          <p className="editorial-label rise-in mb-6" style={delay(0)}>
            Software engineer · Full-stack
          </p>

          {/* Name — the dominant typographic object */}
          <h1
            id="hero-heading"
            className="rise-in font-display text-[clamp(3rem,9vw,6.75rem)] font-light leading-[var(--leading-display)] tracking-[var(--tracking-display)] text-text-primary"
            style={delay(60)}
          >
            Jobel Golde.
          </h1>

          {/* What I do — one concrete line, no marketing copy */}
          <p
            className="rise-in mt-6 max-w-md text-lg leading-[1.5] text-text-secondary"
            style={delay(140)}
          >
            I build full-stack web apps with Laravel, Vue, and React — the kind of
            systems that stay boring under load.
          </p>

          <p
            className="rise-in mt-5 flex items-center gap-2 text-sm text-text-tertiary"
            style={delay(200)}
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            Sorsogon, Philippines
          </p>

          {/* CTAs — one compact solid button + one text link */}
          <div
            className="rise-in mt-10 flex flex-wrap items-center gap-x-7 gap-y-4"
            style={delay(260)}
          >
            <a
              href="#projects"
              className="group inline-flex min-h-11 items-center gap-2 rounded-sm bg-ink px-6 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
            >
              See projects
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden
              />
            </a>
            <a
              href="#contact"
              className="editorial-link group min-h-11 items-center py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
            >
              Get in touch
              <span
                aria-hidden
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </a>
          </div>

          {/* Stack — quiet mono tags */}
          <ul
            aria-label="Core technologies"
            className="rise-in mt-12 flex flex-wrap items-center gap-x-2 gap-y-2"
            style={delay(320)}
          >
            {techStack.map((tech) => (
              <li
                key={tech}
                className="border border-border-subtle bg-bg-surface px-2.5 py-1 font-mono text-[11px] tracking-wide text-text-secondary"
              >
                {tech}
              </li>
            ))}
          </ul>
        </div>

        {/* ── Right — one dominant visual (columns 8–12) ── */}
        <div className="rise-in lg:col-span-5" style={delay(180)}>
          <figure className="relative mx-auto w-full max-w-[400px] lg:max-w-none lg:-translate-y-2 lg:translate-x-2">
            {/* Single dominant visual — settles gently under a fine pointer */}
            <div className="hero-portrait overflow-hidden rounded-sm">
              <Image
                src="/profile.png"
                alt="Portrait of Jobel V. Golde"
                width={1254}
                height={1254}
                priority
                sizes="(max-width: 1024px) 90vw, 420px"
                className="h-auto w-full object-cover"
              />
            </div>
            <figcaption className="editorial-label mt-3 flex items-center justify-between">
              <span>Jobel V. Golde</span>
              <span aria-hidden>Bulan, Sorsogon ↗</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
