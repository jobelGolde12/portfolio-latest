/**
 * Thin wrapper around the Web Speech API.
 *
 * The character must still move its mouth when speech is muted or the browser
 * has no voices, so `speak` always finishes after an estimated duration.
 */

export interface SpeakOptions {
  text: string;
  muted: boolean;
  onEnd: () => void;
}

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

let cachedVoice: SpeechSynthesisVoice | null = null;

function pickVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice) return cachedVoice;
  if (!speechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const english = voices.filter((voice) => voice.lang.toLowerCase().startsWith('en'));
  const pool = english.length > 0 ? english : voices;
  const preferred = [
    'google uk english male',
    'microsoft guy',
    'microsoft ryan',
    'daniel',
    'alex',
    'fred',
    'male',
  ];

  for (const name of preferred) {
    const match = pool.find((voice) => voice.name.toLowerCase().includes(name));
    if (match) {
      cachedVoice = match;
      return match;
    }
  }

  cachedVoice = pool[0] ?? null;
  return cachedVoice;
}

/** Rough speaking length, used for muted playback and as a safety timer. */
export function estimateDuration(text: string): number {
  return Math.min(16_000, 1_400 + text.length * 58);
}

/**
 * Speak a line. Returns a cancel function.
 * `onEnd` fires exactly once — on natural end, on error, on a block, or on cancel.
 */
export function speak({ text, muted, onEnd }: SpeakOptions): () => void {
  let finished = false;
  let timer = 0;

  const finish = () => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timer);
    onEnd();
  };

  if (muted || !speechSupported()) {
    timer = window.setTimeout(finish, estimateDuration(text));
    return () => {
      finished = true;
      window.clearTimeout(timer);
    };
  }

  const synth = window.speechSynthesis;

  try {
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.97;
    utterance.pitch = 0.9;
    utterance.volume = 1;
    const voice = pickVoice();
    if (voice) utterance.voice = voice;
    utterance.onend = finish;
    utterance.onerror = finish;
    synth.speak(utterance);
    // If the browser blocks playback without a gesture, onend never fires.
    timer = window.setTimeout(finish, estimateDuration(text) + 4_000);
  } catch {
    timer = window.setTimeout(finish, estimateDuration(text));
  }

  return () => {
    finished = true;
    window.clearTimeout(timer);
    if (speechSupported()) window.speechSynthesis.cancel();
  };
}
