/**
 * Playback of pre-generated greeting audio.
 *
 * Uses an HTMLAudioElement plus a Web Audio analyser so the mouth can follow
 * the actual speech amplitude. Playback is attempted on scene ready; if the
 * browser blocks it (autoplay policy), the caller shows a "Hear my welcome"
 * prompt and calls `play()` again from a user gesture.
 */

export type AudioHandle = {
  cancel: () => void;
  play: () => Promise<boolean>;
};

export function audioUrlFor(key: 'en' | 'short' | 'fil'): string {
  const map: Record<string, string> = {
    en: '/audio/avatar/greeting-en.mp3',
    short: '/audio/avatar/greeting-short-en.mp3',
    fil: '/audio/avatar/greeting-fil.mp3',
  };
  return map[key];
}

export function createGreetingAudio(
  url: string,
  volume: number,
  onMouth: (value: number) => void,
  onEnd: () => void,
): AudioHandle {
  let audio: HTMLAudioElement | null = null;
  let ctx: AudioContext | null = null;
  let analyser: AnalyserNode | null = null;
  let raf = 0;
  let cancelled = false;
  let finished = false;
  let started = false;

  const cleanup = () => {
    cancelAnimationFrame(raf);
    if (audio) {
      audio.pause();
      audio.src = '';
      audio = null;
    }
    if (ctx) {
      ctx.close().catch(() => {});
      ctx = null;
    }
    analyser = null;
    onMouth(0);
  };

  const finish = () => {
    if (finished || cancelled) return;
    finished = true;
    cleanup();
    onEnd();
  };

  const pump = () => {
    if (cancelled || finished || !analyser) return;
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteTimeDomainData(data);
    let sum = 0;
    for (let i = 0; i < data.length; i += 1) {
      const x = (data[i] - 128) / 128;
      sum += x * x;
    }
    const rms = Math.sqrt(sum / data.length);
    onMouth(Math.min(1, rms * 5));
    raf = requestAnimationFrame(pump);
  };

  const setupAnalysis = () => {
    if (!audio) return;
    try {
      const AC =
        (window as unknown as { AudioContext?: typeof AudioContext }).AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC && !ctx) {
        ctx = new AC();
        const src = ctx.createMediaElementSource(audio);
        analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        src.connect(analyser);
        analyser.connect(ctx.destination);
      }
    } catch {
      analyser = null;
    }
  };

  const play = async (): Promise<boolean> => {
    if (cancelled) return false;
    if (started && audio && !audio.paused) return true;
    try {
      if (!audio) {
        audio = new Audio(url);
        audio.crossOrigin = 'anonymous';
        audio.volume = volume;
        audio.onended = () => finish();
        audio.onerror = () => finish();
      }
      setupAnalysis();
      if (ctx && ctx.state === 'suspended') await ctx.resume();
      const promise = audio.play();
      if (promise) await promise;
      started = true;
      if (analyser) pump();
      return true;
    } catch {
      // autoplay blocked or other failure
      return false;
    }
  };

  return {
    play,
    cancel: () => {
      cancelled = true;
      finished = true;
      cleanup();
    },
  };
}