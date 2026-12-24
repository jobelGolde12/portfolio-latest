'use client';

import { motion as Motion } from 'motion/react';
import { useCharacter } from '@/lib/character/store';

export default function SubtitleBar() {
  const { subtitle } = useCharacter();
  if (!subtitle) return null;
  return (
    <Motion.p
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="pointer-events-none fixed bottom-32 left-1/2 z-30 max-w-[90vw] -translate-x-1/2 text-center font-mono text-[12px] leading-relaxed text-white/85 sm:bottom-36 sm:text-[13px]"
    >
      {subtitle}
    </Motion.p>
  );
}