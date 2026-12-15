import type { Transition } from 'motion/react';

/**
 * One motion language for the whole site.
 *
 * Every reveal, hover and menu transition draws from the values below so the
 * page feels like one product. Keep new animation code on these tokens.
 */
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** Durations in seconds. */
export const DURATION = {
  /** Hover/press feedback and small state changes. */
  fast: 0.18,
  /** Menus, dialogs, inline messages. */
  base: 0.3,
  /** Scroll reveals. */
  reveal: 0.5,
  /** Hero entrance only. */
  hero: 0.6,
} as const;

/** Travel distance for a reveal, in px. Small on purpose. */
export const REVEAL_OFFSET = 12;

/** Shared viewport trigger for scroll reveals. */
export const REVEAL_VIEWPORT = { once: true, margin: '-80px' } as const;

/** Standard reveal transition. */
export function revealTransition(delay = 0): Transition {
  return { duration: DURATION.reveal, ease: EASE_OUT, delay };
}
