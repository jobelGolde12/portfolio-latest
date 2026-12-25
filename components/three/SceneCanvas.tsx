'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { Suspense, useEffect } from 'react';
import * as THREE from 'three';
import { setGaze } from '@/lib/character/channel';
import { useQuality } from '@/lib/three/quality';
import AdaptiveQuality from './AdaptiveQuality';
import Scene from './Scene';

/** Keeps the renderer DPR within the active quality tier. */
function QualityController({ dprMax }: { dprMax: number }) {
  const setDpr = useThree((state) => state.setDpr);
  useEffect(() => {
    const device = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    setDpr(Math.min(device, dprMax));
  }, [dprMax, setDpr]);
  return null;
}

export default function SceneCanvas({ reducedMotion }: { reducedMotion: boolean }) {
  const { profile, manual } = useQuality();

  const trackPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setGaze(
      ((event.clientX - rect.left) / rect.width - 0.5) * 2,
      -((event.clientY - rect.top) / rect.height - 0.5) * 2,
    );
  };

  return (
    <div
      className="absolute inset-0 touch-none"
      onPointerMove={trackPointer}
      onPointerLeave={() => setGaze(0, 0)}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false }}
        camera={{ position: [0.74, 1.56, 2.2], fov: 30, near: 0.08, far: 32 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.06;
          // The frame budget guard resets these counts once per frame so the
          // numbers include the post-processing passes.
          gl.info.autoReset = false;
          // three r188 dropped PCFSoftShadowMap; PCF + soft contact shadows are the
          // available soft-shadow combination.
          gl.shadowMap.type = THREE.PCFShadowMap;
        }}
      >
        <QualityController dprMax={profile.dprMax} />
        <AdaptiveQuality profile={profile} manual={manual} />
        <Suspense fallback={null}>
          <Scene reducedMotion={reducedMotion} />
        </Suspense>
      </Canvas>
    </div>
  );
}
