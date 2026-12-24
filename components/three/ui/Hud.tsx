'use client';

import { motion as Motion } from 'motion/react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useCharacter, type CharacterState } from '@/lib/character/store';
import { useQuality } from '@/lib/three/quality';
import { cn } from '@/lib/utils';
import InteractionPanel from './InteractionPanel';
import SpeechBubble from './SpeechBubble';

const STATUS: Record<CharacterState, string> = {
  boot: 'loading',
  idle: 'ready',
  typing: 'working',
  talking: 'speaking',
  thinking: 'thinking',
  greeting: 'greeting',
  listening: 'listening',
};

function IconButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      aria-label={label}
      title={label}
      className={cn(
        'grid h-8 w-8 place-items-center border backdrop-blur-md transition-colors duration-150',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
        pressed
          ? 'border-white/30 bg-white/10 text-white'
          : 'border-white/12 bg-black/35 text-white/50 hover:border-white/30 hover:text-white/90',
      )}
    >
      {children}
    </button>
  );
}

export default function Hud({ reducedMotion }: { reducedMotion: boolean }) {
  const { state, sound, setSound, motionOn, setMotionOn } = useCharacter();
  const { profile, cycleTier } = useQuality();

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      <header className="flex items-start justify-between p-4 sm:p-7">
        <Motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        >
          <h1 className="font-display text-[12px] uppercase tracking-[0.34em] text-white sm:text-[13px]">
            Jobel Golde
          </h1>
          <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.24em] text-text-tertiary sm:text-[10px]">
            Interactive portfolio
          </p>
        </Motion.div>

        <div className="pointer-events-auto flex items-center gap-2">
          <span className="mr-1 hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-text-tertiary sm:flex">
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full transition-colors',
                state === 'boot' ? 'bg-white/25' : 'bg-ink',
              )}
            />
            {STATUS[state]}
          </span>
          <button
            type="button"
            onClick={cycleTier}
            aria-label={`Graphics quality: ${profile.label}. Click to change.`}
            title="Graphics quality"
            className="h-8 border border-white/12 bg-black/35 px-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/60 backdrop-blur-md transition-colors hover:border-white/30 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            {profile.label}
          </button>
          <IconButton label={sound ? 'Mute voice' : 'Enable voice'} pressed={sound} onClick={() => setSound(!sound)}>
            {sound ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </IconButton>
          <IconButton
            label={motionOn ? 'Reduce movement' : 'Enable movement'}
            pressed={motionOn}
            onClick={() => setMotionOn(!motionOn)}
          >
            {motionOn ? <Pause size={13} /> : <Play size={13} />}
          </IconButton>
        </div>
      </header>

      <div className="bg-gradient-to-t from-black/90 via-black/40 to-transparent px-4 pb-4 pt-24 sm:px-7 sm:pb-7">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 sm:gap-4">
          <SpeechBubble reducedMotion={reducedMotion} />
          <InteractionPanel />
          <p className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-text-faint sm:block [@media(max-height:560px)]:hidden">
            Drag to orbit · Scroll to zoom · Answers are spoken by the character
          </p>
        </div>
      </div>
    </div>
  );
}
