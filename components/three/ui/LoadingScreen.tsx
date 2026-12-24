'use client';

import { useProgress } from '@react-three/drei';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

const STAGES = ['Preparing 3D environment', 'Lighting the office', 'Seating the character'];

export default function LoadingScreen() {
  const { progress } = useProgress();
  const [synthetic, setSynthetic] = useState(6);
  const frame = useRef(0);

  // The scene builds in code, so real progress is instant. A short synthetic
  // ramp keeps the transition calm instead of flashing.
  useEffect(() => {
    const id = window.setInterval(() => {
      frame.current += 1;
      setSynthetic((value) => {
        const limit = 88;
        if (value >= limit) return limit;
        return Math.min(limit, value + Math.max(0.8, (limit - value) * 0.06));
      });
    }, 90);
    return () => window.clearInterval(id);
  }, []);

  const value = Math.max(synthetic, progress);
  const stage = STAGES[Math.min(STAGES.length - 1, Math.floor((value / 100) * STAGES.length))];

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#080807] px-6 py-8 sm:px-12 sm:py-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-text-tertiary">
        <span>Jobel Golde</span>
        <span>Interactive portfolio</span>
      </div>

      <div className="mx-auto w-full max-w-xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-text-tertiary">
          Loading experience
        </p>
        <p className="mt-4 font-display text-[clamp(1.6rem,4vw,2.4rem)] leading-[1.1] text-white">
          {stage}
          <span className="text-ink">.</span>
        </p>

        <div className="mt-8 h-px w-full bg-white/15">
          <motion.div
            className="h-px bg-ink"
            initial={{ width: '0%' }}
            animate={{ width: `${value}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>

        <div className="mt-3 flex justify-between font-mono text-[11px] text-text-tertiary">
          <span>{stage.toLowerCase()}…</span>
          <span>{Math.round(value)}%</span>
        </div>
      </div>

      <p className="font-mono text-[11px] text-text-faint">
        A real 3D character, built in the browser. No video, no cut-out.
      </p>
    </motion.div>
  );
}
