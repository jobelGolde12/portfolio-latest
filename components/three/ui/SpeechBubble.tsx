'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { getTopic } from '@/lib/character/persona';
import { useCharacter } from '@/lib/character/store';

export default function SpeechBubble({ reducedMotion }: { reducedMotion: boolean }) {
  const { caption, captionLabel, activeTopic } = useCharacter();
  const [typed, setTyped] = useState<{ full: string; text: string }>({ full: '', text: '' });

  useEffect(() => {
    if (!caption || reducedMotion) return;
    let index = 0;
    const id = window.setInterval(() => {
      index += 2;
      setTyped({ full: caption, text: caption.slice(0, index) });
      if (index >= caption.length) window.clearInterval(id);
    }, 18);
    return () => window.clearInterval(id);
  }, [caption, reducedMotion]);

  const visibleText = reducedMotion || typed.full !== caption ? caption ?? '' : typed.text;
  const links = activeTopic ? getTopic(activeTopic).links ?? [] : [];

  return (
    <AnimatePresence>
      {caption && (
        <motion.div
          key="caption"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto max-w-[34rem] border-l border-ink/70 bg-black/70 py-3 pl-4 pr-5 backdrop-blur-[2px]"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-ink">
            {captionLabel}
          </p>
          <p
            aria-live="polite"
            className="mt-2 text-[14px] leading-[1.6] text-text-secondary sm:text-[15px]"
          >
            {visibleText}
            {visibleText.length < caption.length && (
              <span className="ml-0.5 inline-block h-[1em] w-[1px] translate-y-[2px] bg-ink" />
            )}
          </p>

          {links.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target={link.href.startsWith('mailto:') ? undefined : '_blank'}
                  rel="noreferrer noopener"
                  className="font-mono text-[11px] text-text-secondary underline decoration-white/25 underline-offset-4 transition-colors hover:text-ink"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
