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
import { speak } from './speech';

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
  ask: (topic: TopicId) => void;
  setSound: (on: boolean) => void;
  setMotionOn: (on: boolean) => void;
  startTyping: () => void;
  stopTyping: () => void;
  markReady: () => void;
}

const CharacterContext = createContext<CharacterApi | null>(null);

export function CharacterProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CharacterState>('boot');
  const [caption, setCaption] = useState<string | null>(null);
  const [captionLabel, setCaptionLabel] = useState('Jobel');
  const [activeTopic, setActiveTopic] = useState<TopicId | null>(null);
  const [sound, setSoundState] = useState(true);
  const [motionOn, setMotionOnState] = useState(true);
  const [ready, setReady] = useState(false);

  const responseTimer = useRef<number | null>(null);
  const cleanupTimer = useRef<number | null>(null);
  const cancelSpeech = useRef<(() => void) | null>(null);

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
    characterMotion.speaking = false;
    characterMotion.mouth = 0;
  }, []);

  const settle = useCallback(
    (text: string) => {
      setState('idle');
      cleanupTimer.current = window.setTimeout(() => {
        setCaption((current) => (current === text ? null : current));
      }, 14_000);
    },
    [],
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
    if (!on && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const setMotionOn = useCallback((on: boolean) => setMotionOnState(on), []);

  const markReady = useCallback(() => setReady(true), []);

  // Keep the animation channel in step with the behaviour state.
  useEffect(() => {
    characterMotion.typing = state === 'typing' ? 1 : 0;
    characterMotion.lookLaptop = state === 'typing' ? 1 : 0;
    characterMotion.greeting = state === 'greeting' ? 1 : 0;
  }, [state]);

  // Greeting runs once, after the scene reports that it is on screen.
  const greeted = useRef(false);
  useEffect(() => {
    if (!ready || greeted.current) return;
    greeted.current = true;
    responseTimer.current = window.setTimeout(() => {
      setState('greeting');
      responseTimer.current = window.setTimeout(() => {
        setState('talking');
        speakLine(GREETING, () => settle(GREETING));
      }, 1_200);
    }, 180);
  }, [ready, settle, speakLine]);

  useEffect(() => {
    return () => {
      clearTimers();
      if (cancelSpeech.current) cancelSpeech.current();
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
      ask,
      setSound,
      setMotionOn,
      startTyping,
      stopTyping,
      markReady,
    }),
    [
      state,
      caption,
      captionLabel,
      activeTopic,
      sound,
      motionOn,
      ready,
      ask,
      setSound,
      setMotionOn,
      startTyping,
      stopTyping,
      markReady,
    ],
  );

  return <CharacterContext.Provider value={value}>{children}</CharacterContext.Provider>;
}

export function useCharacter(): CharacterApi {
  const context = useContext(CharacterContext);
  if (!context) throw new Error('useCharacter must be used inside CharacterProvider');
  return context;
}
