'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { characterMotion } from './channel';
import { GREETING, getTopic, type TopicId } from './persona';
import { speak, estimateDuration } from './speech';
import { createGreetingAudio, audioUrlFor } from './audio';
import { avatarVoiceConfig } from './voiceConfig';

export type CharacterState =
  | 'boot'
  | 'idle'
  | 'typing'
  | 'talking'
  | 'thinking'
  | 'greeting'
  | 'listening';

export type { CharacterMotion } from './channel';

export interface CharacterApi {
  state: CharacterState;
  caption: string | null;
  captionLabel: string;
  activeTopic: TopicId | null;
  sound: boolean;
  motionOn: boolean;
  ready: boolean;
  audioBlocked: boolean;
  subtitle: string | null;
  ask: (topic: TopicId) => void;
  setSound: (on: boolean) => void;
  setMotionOn: (on: boolean) => void;
  startTyping: () => void;
  stopTyping: () => void;
  markReady: () => void;
  replayGreeting: () => void;
  skipGreeting: () => void;
  hearWelcome: () => void;
}

const CharacterContext = createContext<CharacterApi | null>(null);

const SOUND_KEY = 'portfolio-sound-enabled';

function loadSoundPref(): boolean {
  if (typeof window === 'undefined') return avatarVoiceConfig.enabledByDefault;
  try {
    const raw = window.localStorage.getItem(SOUND_KEY);
    if (raw === null) return avatarVoiceConfig.enabledByDefault;
    return raw === '1';
  } catch {
    return avatarVoiceConfig.enabledByDefault;
  }
}

export function CharacterProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CharacterState>('boot');
  const [caption, setCaption] = useState<string | null>(null);
  const [captionLabel, setCaptionLabel] = useState('Jobel');
  const [activeTopic, setActiveTopic] = useState<TopicId | null>(null);
  const [sound, setSoundState] = useState<boolean>(loadSoundPref);
  const [motionOn, setMotionOnState] = useState(true);
  const [ready, setReady] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [subtitle, setSubtitle] = useState<string | null>(null);

  const responseTimer = useRef<number | null>(null);
  const cleanupTimer = useRef<number | null>(null);
  const cancelSpeech = useRef<(() => void) | null>(null);
  const audioHandle = useRef<ReturnType<typeof createGreetingAudio> | null>(null);
  const greeted = useRef(false);

  const clearTimers = useCallback(() => {
    if (responseTimer.current) window.clearTimeout(responseTimer.current);
    if (cleanupTimer.current) window.clearTimeout(cleanupTimer.current);
    responseTimer.current = null;
    cleanupTimer.current = null;
  }, []);

  const stopSpeech = useCallback(() => {
    if (cancelSpeech.current) {
      cancelSpeech.current();
      cancelSpeech.current = null;
    }
    if (audioHandle.current) {
      audioHandle.current.cancel();
      audioHandle.current = null;
    }
    characterMotion.speaking = false;
    characterMotion.mouth = 0;
  }, []);

  const settle = useCallback((text: string) => {
    setState('idle');
    setSubtitle(null);
    cleanupTimer.current = window.setTimeout(() => {
      setCaption((current) => (current === text ? null : current));
    }, 14_000);
  }, []);

  const runGreetingAudio = useCallback(
    (text: string) => {
      stopSpeech();
      characterMotion.speaking = true;
      setCaption(text);
      setSubtitle(text);
      setAudioBlocked(false);

      if (!sound) {
        // Muted: visual timing only, no audio.
        responseTimer.current = window.setTimeout(() => {
          characterMotion.speaking = false;
          characterMotion.mouth = 0;
          settle(text);
        }, estimateDuration(text));
        return;
      }

      const handle = createGreetingAudio(
        audioUrlFor('en'),
        avatarVoiceConfig.volume,
        (v) => {
          characterMotion.mouth = v;
        },
        () => {
          characterMotion.speaking = false;
          characterMotion.mouth = 0;
          audioHandle.current = null;
          settle(text);
        },
      );
      audioHandle.current = handle;
      handle.play().then((ok) => {
        if (!ok) {
          // autoplay blocked: keep visual, show prompt
          setAudioBlocked(true);
          // finish after estimated duration so state resolves
          responseTimer.current = window.setTimeout(() => {
            characterMotion.speaking = false;
            characterMotion.mouth = 0;
            settle(text);
          }, estimateDuration(text));
        }
      });
    },
    [sound, settle, stopSpeech],
  );

  const speakLine = useCallback(
    (text: string, onDone: () => void) => {
      stopSpeech();
      characterMotion.speaking = true;
      setCaption(text);
      cancelSpeech.current = speak({
        text,
        muted: !sound,
        onEnd: () => {
          characterMotion.speaking = false;
          characterMotion.mouth = 0;
          cancelSpeech.current = null;
          onDone();
        },
      });
    },
    [sound, stopSpeech],
  );

  const ask = useCallback(
    (id: TopicId) => {
      const topic = getTopic(id);
      clearTimers();
      stopSpeech();
      setActiveTopic(id);
      setCaptionLabel(topic.label);
      setCaption(null);
      setSubtitle(null);
      setState('thinking');
      responseTimer.current = window.setTimeout(() => {
        setState('talking');
        speakLine(topic.speech, () => settle(topic.speech));
      }, 720);
    },
    [clearTimers, settle, speakLine, stopSpeech],
  );

  const startTyping = useCallback(() => {
    clearTimers();
    stopSpeech();
    setCaption(null);
    setSubtitle(null);
    setActiveTopic(null);
    setCaptionLabel('Jobel');
    setState('typing');
    responseTimer.current = window.setTimeout(() => setState('idle'), 16_000);
  }, [clearTimers, stopSpeech]);

  const stopTyping = useCallback(() => {
    clearTimers();
    setState('idle');
  }, [clearTimers]);

  const setSound = useCallback((on: boolean) => {
    setSoundState(on);
    try {
      window.localStorage.setItem(SOUND_KEY, on ? '1' : '0');
    } catch {
      // ignore
    }
    if (!on && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (!on) {
      if (audioHandle.current) {
        audioHandle.current.cancel();
        audioHandle.current = null;
      }
    }
  }, []);

  const setMotionOn = useCallback((on: boolean) => setMotionOnState(on), []);

  const markReady = useCallback(() => setReady(true), []);

  const hearWelcome = useCallback(() => {
    if (!audioHandle.current) return;
    setAudioBlocked(false);
    audioHandle.current.play().then((ok) => {
      if (!ok) setAudioBlocked(true);
    });
  }, []);

  const replayGreeting = useCallback(() => {
    clearTimers();
    stopSpeech();
    setAudioBlocked(false);
    setState('greeting');
    responseTimer.current = window.setTimeout(() => {
      setState('talking');
      runGreetingAudio(GREETING);
    }, 1_200);
  }, [clearTimers, stopSpeech, runGreetingAudio]);

  const skipGreeting = useCallback(() => {
    clearTimers();
    stopSpeech();
    setState('idle');
    setSubtitle(null);
  }, [clearTimers, stopSpeech]);

  // Keep the animation channel in step with the behaviour state.
  useEffect(() => {
    characterMotion.typing = state === 'typing' ? 1 : 0;
    characterMotion.lookLaptop = state === 'typing' ? 1 : 0;
    characterMotion.greeting = state === 'greeting' ? 1 : 0;
  }, [state]);

  // Greeting runs once, after the scene reports that it is on screen.
  useEffect(() => {
    if (!ready || greeted.current) return;
    greeted.current = true;
    responseTimer.current = window.setTimeout(() => {
      setState('greeting');
      responseTimer.current = window.setTimeout(() => {
        setState('talking');
        runGreetingAudio(GREETING);
      }, 1_200);
    }, 180);
  }, [ready, runGreetingAudio]);

  useEffect(() => {
    return () => {
      clearTimers();
      if (cancelSpeech.current) cancelSpeech.current();
      if (audioHandle.current) audioHandle.current.cancel();
    };
  }, [clearTimers]);

  const value = useMemo<CharacterApi>(
    () => ({
      state,
      caption,
      captionLabel,
      activeTopic,
      sound,
      motionOn,
      ready,
      audioBlocked,
      subtitle,
      ask,
      setSound,
      setMotionOn,
      startTyping,
      stopTyping,
      markReady,
      replayGreeting,
      skipGreeting,
      hearWelcome,
    }),
    [
      state,
      caption,
      captionLabel,
      activeTopic,
      sound,
      motionOn,
      ready,
      audioBlocked,
      subtitle,
      ask,
      setSound,
      setMotionOn,
      startTyping,
      stopTyping,
      markReady,
      replayGreeting,
      skipGreeting,
      hearWelcome,
    ],
  );

  return <CharacterContext.Provider value={value}>{children}</CharacterContext.Provider>;
}

export function useCharacter(): CharacterApi {
  const context = useContext(CharacterContext);
  if (!context) throw new Error('useCharacter must be used inside CharacterProvider');
  return context;
}