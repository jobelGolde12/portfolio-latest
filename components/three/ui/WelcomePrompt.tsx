'use client';

import { motion as Motion } from 'motion/react';
import { useCharacter } from '@/lib/character/store';

export default function WelcomePrompt() {
  const { audioBlocked, hearWelcome, skipGreeting, state } = useCharacter();

  if (!audioBlocked && state !== 'greeting' && state !== 'talking') return null;

  return (
    <div className="pointer-events-none fixed bottom-24 left-1/2 z-30 -translate-x-1/2 sm:bottom-28">
      {audioBlocked && (
        <Motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="pointer-events-auto flex items-center gap-2 border border-white/20 bg-black/60 px-3 py-2 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={hearWelcome}
            className="font-mono text-[10px] uppercase tracking-[0.2em] text-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Hear my welcome
          </button>
          <span className="text-white/30">·</span>
          <button
            type="button"
            onClick={skipGreeting}
            className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Skip
          </button>
        </Motion.div>
      )}
    </div>
  );
}