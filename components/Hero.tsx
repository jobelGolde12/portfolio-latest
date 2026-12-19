import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { AnimatedHeadline } from '@/components/AnimatedHeadline';
import { ScanField } from '@/components/ScanField';
import { buttonStyles } from '@/components/ui/button';

const techStack = ['Laravel', 'React', 'Next.js', 'Vue.js', 'TypeScript', 'MySQL'];

/** Staggered page entrance. CSS only — the hero renders without JavaScript. */
const delay = (ms: number) => ({ '--rise-delay': `${ms}ms` }) as React.CSSProperties;

export default function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[640px] overflow-hidden bg-bg-base pb-16 pt-32 sm:pt-36 lg:min-h-[1000px] lg:items-end lg:pb-24 lg:pt-40"
    >
      <ScanField />

      <div className="relative mx-auto grid w-full max-w-[1920px] grid-cols-1 items-end gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-16">
        {/* ── Left — the statement (columns 1–7) ── */}
        <div className="flex flex-col items-start lg:col-span-7">
          <p className="rise-in editorial-label mb-7" style={delay(0)}>
            Software engineer · Full-stack
          </p>

          {/* Name — the dominant typographic object. Lemon on the first word. */}
          <h1 id="hero-heading" className="rise-in hifi-display" aria-label="Jobel Golde.">
            <AnimatedHeadline
              text="Jobel Golde."
              accentWords={1}
              delay={60}
              stagger={70}
              labelOnly
            />
          </h1>

          {/* Positioning statement */}
          <p
            className="rise-in mt-8 max-w-2xl font-display text-[clamp(1.5rem,2.6vw,2.5rem)] font-normal leading-[1.12] tracking-normal text-text-primary"
            style={delay(320)}
          >
            <AnimatedHeadline
              text="Systems that stay boring under load."
              accentWords={1}
              delay={320}
              stagger={26}
            />
          </p>

          {/* What I do — one concrete line, no marketing copy */}
          <p
            className="rise-in mt-7 max-w-xl text-base leading-[1.63] text-text-secondary"
            style={delay(520)}
          >
            Full-stack developer building web applications with Laravel, Vue.js, React and
            Next.js — for schools, barangays and small teams.
          </p>

          {/* CTAs — one Lemon Block Button plus a quiet text link */}
          <div
            className="rise-in mt-10 flex flex-wrap items-center gap-x-7 gap-y-4"
            style={delay(620)}
          >
            <a href="#projects" className={buttonStyles('primary', 'md')}>
              See projects
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </a>
            <a
              href="#contact"
              className="editorial-link group min-h-11 items-center py-3 font-mono text-[12px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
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
            className="rise-in mt-12 flex flex-wrap items-center gap-2"
            style={delay(700)}
          >
            {techStack.map((tech) => (
              <li
                key={tech}
                className="border border-border-subtle px-2.5 py-1 font-mono text-[11px] leading-[1.45] text-text-secondary"
              >
                {tech}
              </li>
            ))}
          </ul>
        </div>

        {/* ── Right — the portrait plate (columns 8–12) ── */}
        <div className="rise-in lg:col-span-5" style={delay(180)}>
          <figure className="relative mx-auto w-full max-w-[420px] lg:max-w-none">
            <div className="border border-border-subtle bg-bg-surface">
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
            <figcaption className="flex items-center justify-between gap-4 border-x border-b border-border-subtle bg-bg-surface px-4 py-2.5 font-mono text-[11px] leading-[1.45] tracking-normal text-text-tertiary">
              <span>Jobel V. Golde</span>
              <span>Sorsogon, Philippines</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
