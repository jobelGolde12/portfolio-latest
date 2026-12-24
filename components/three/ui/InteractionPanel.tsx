'use client';

import { PERSONA_TOPICS } from '@/lib/character/persona';
import { useCharacter } from '@/lib/character/store';
import { cn } from '@/lib/utils';

export default function InteractionPanel() {
  const { ask, activeTopic, state, startTyping, stopTyping } = useCharacter();
  const typing = state === 'typing';
  const ready = state !== 'boot';

  return (
    <div className="scrollbar-hide pointer-events-auto flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-0">
      {PERSONA_TOPICS.map((topic) => {
        const active = activeTopic === topic.id;
        return (
          <button
            key={topic.id}
            type="button"
            onClick={() => ask(topic.id)}
            aria-pressed={active}
            className={cn(
              'shrink-0 border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] backdrop-blur-md transition-colors duration-150 sm:text-[11px]',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
              active
                ? 'border-ink bg-ink text-black'
                : 'border-white/15 bg-black/35 text-white/80 hover:border-white/45 hover:bg-white/10 hover:text-white',
            )}
          >
            {topic.label}
          </button>
        );
      })}

      <span aria-hidden className="mx-1 hidden h-5 w-px bg-white/15 sm:block" />

      <button
        type="button"
        onClick={typing ? stopTyping : startTyping}
        disabled={!ready}
        aria-pressed={typing}
        className={cn(
          'shrink-0 border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] backdrop-blur-md transition-colors duration-150 sm:text-[11px]',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
          typing
            ? 'border-white/60 bg-white/10 text-white'
            : 'border-white/15 bg-black/35 text-white/80 hover:border-white/45 hover:bg-white/10 hover:text-white',
          !ready && 'cursor-not-allowed opacity-40',
        )}
      >
        {typing ? 'Stop typing' : 'Let him type'}
      </button>
    </div>
  );
}
