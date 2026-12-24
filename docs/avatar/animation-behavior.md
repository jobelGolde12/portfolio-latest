# Animation behavior

- State machine lives in `lib/character/store.tsx` (states: boot, idle, typing, talking, thinking, greeting, listening).
- Greeting runs once after scene ready. Visual greeting starts at ~0.18s; speech at ~1.4s.
- Mouth is driven by pre-generated audio amplitude via Web Audio analyser (`lib/character/audio.ts`), not random opening. Falls back to Web Speech API (`lib/character/speech.ts`) if audio fails.
- Autoplay policy: if browser blocks audio, a "Hear my welcome" prompt is shown; clicking plays audio from a user gesture.
- Replay (`replayGreeting`) and skip (`skipGreeting`) supported.
- Reduced motion respected via `motionOn` and `prefers-reduced-motion`.
- Mute persists in localStorage (`portfolio-sound-enabled`).
