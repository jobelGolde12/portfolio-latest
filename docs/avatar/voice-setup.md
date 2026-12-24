# Voice setup

- Provider: pre-generated Piper TTS (free, local).
- Voice model: en_US-ryan-medium (masculine). License: see https://github.com/rhasspy/piper (voices under CC BY-SA 4.0 / MIT depending on model; verify before commercial use).
- Tooling lives in `tools/` (gitignored). Not shipped to visitors.
- Generated files: `public/audio/avatar/greeting-en.mp3`, `greeting-short-en.mp3`, `greeting-fil.mp3`.
- To regenerate: run piper with the script text, then ffmpeg to mp3. See tools/tts.
- Browser fallback: Web Speech API via `lib/character/speech.ts`.
- Autoplay: handled in store; no repeated play() calls.
