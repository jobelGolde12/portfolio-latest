'use client';

import dynamic from 'next/dynamic';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { CharacterProvider, useCharacter } from '@/lib/character/store';
import FallbackPanel from './FallbackPanel';
import Hud from './ui/Hud';
import WelcomePrompt from './ui/WelcomePrompt';
import LoadingScreen from './ui/LoadingScreen';
import PerfOverlay from './ui/PerfOverlay';
import SceneErrorBoundary from './SceneErrorBoundary';

const SceneCanvas = dynamic(() => import('./SceneCanvas'), { ssr: false });

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

function Stage() {
  const { ready, motionOn } = useCharacter();
  const prefersReduced = useReducedMotion();
  const reducedMotion = Boolean(prefersReduced) || !motionOn;

  const [webgl, setWebgl] = useState<'checking' | 'supported' | 'missing'>('checking');
  const [failed, setFailed] = useState(false);
  const [minimumElapsed, setMinimumElapsed] = useState(false);

  useEffect(() => {
    const probe = window.setTimeout(
      () => setWebgl(supportsWebGL() ? 'supported' : 'missing'),
      0,
    );
    const timer = window.setTimeout(() => setMinimumElapsed(true), 2_100);
    return () => {
      window.clearTimeout(probe);
      window.clearTimeout(timer);
    };
  }, []);

  const showLoader = !minimumElapsed || !ready;
  const broken = webgl === 'missing' || failed;

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#080807]">
      {webgl === 'supported' && !failed && (
        <SceneErrorBoundary onError={() => setFailed(true)}>
          <SceneCanvas reducedMotion={reducedMotion} />
        </SceneErrorBoundary>
      )}

      {!broken && <Hud reducedMotion={reducedMotion} />}
      {!broken && <PerfOverlay />}
      {!broken && <WelcomePrompt />}

      <AnimatePresence>{!broken && showLoader && <LoadingScreen key="loader" />}</AnimatePresence>

      {broken && <FallbackPanel reason={webgl === 'missing' ? 'webgl' : 'error'} />}
    </div>
  );
}

export default function Experience() {
  return (
    <CharacterProvider>
      <Stage />
    </CharacterProvider>
  );
}
