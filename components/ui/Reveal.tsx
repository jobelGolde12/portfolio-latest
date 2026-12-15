'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { REVEAL_OFFSET, REVEAL_VIEWPORT, revealTransition } from '@/lib/motion';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Minimal client island: fades its children up when scrolled into view.
 * Lets surrounding sections stay server components (less client JS).
 *
 * With `prefers-reduced-motion` the content renders immediately — no movement,
 * no opacity animation.
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: REVEAL_OFFSET }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={revealTransition(delay)}
      className={className}
    >
      {children}
    </motion.div>
  );
}
