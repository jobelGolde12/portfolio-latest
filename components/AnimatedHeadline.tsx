'use client';

import { useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

interface AnimatedHeadlineProps {
  /** Full headline text — rendered to assistive tech as one clean string. */
  text: string;
  /**
   * How many leading words carry the Lemon Signal accent.
   * The style reference puts Lemon on the first word or line of every
   * headline and leaves the rest Paper White.
   */
  accentWords?: number;
  className?: string;
  /** Delay before the first character lands, in milliseconds. */
  delay?: number;
  /** Stagger between characters, in milliseconds. */
  stagger?: number;
  /**
   * Skip the visually-hidden copy of the text.
   *
   * Use this when the parent heading carries `aria-label={text}` instead —
   * the heading's accessible name then comes from the label, and the DOM
   * keeps exactly one copy of the string. That matters for anything that
   * asserts on text content (tests, crawlers, reading-time estimators).
   */
  labelOnly?: boolean;
}

/**
 * Headline that animates in character by character.
 *
 * Accessibility: the animated glyphs are `aria-hidden`, and the untouched
 * string is exposed once — either through a visually-hidden copy, or through
 * the parent heading's `aria-label` when `labelOnly` is set. Screen readers
 * and search engines see plain prose rather than a pile of spans. Under
 * `prefers-reduced-motion` the plain string is rendered directly.
 */
export function AnimatedHeadline({
  text,
  accentWords = 1,
  className,
  delay = 0,
  stagger = 18,
  labelOnly = false,
}: AnimatedHeadlineProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <span className={className}>{text}</span>;
  }

  const words = text.split(' ');
  let charIndex = 0;

  return (
    <span className={className}>
      {labelOnly ? null : <span className="sr-only">{text}</span>}
      <span aria-hidden="true">
        {words.map((word, wordIndex) => (
          <span key={`${word}-${wordIndex}`}>
            <span className="char-word">
              {Array.from(word).map((char) => {
                const index = charIndex++;
                return (
                  <span
                    key={`${char}-${index}`}
                    className={cn('char', wordIndex < accentWords && 'text-accent-signal')}
                    style={
                      {
                        '--char-delay': `${delay + index * stagger}ms`,
                      } as React.CSSProperties
                    }
                  >
                    {char}
                  </span>
                );
              })}
            </span>
            {wordIndex < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </span>
  );
}
