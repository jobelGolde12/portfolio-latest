'use client';

import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { useEffect } from 'react';
import { characterMotion } from '@/lib/character/channel';
import { useCharacter } from '@/lib/character/store';
import CameraRig from './CameraRig';
import Character from './character/Character';
import Office from './Office';

interface SceneProps {
  reducedMotion: boolean;
}

export default function Scene({ reducedMotion }: SceneProps) {
  const { state, markReady } = useCharacter();

  useEffect(() => {
    const timer = window.setTimeout(() => markReady(), 450);
    return () => window.clearTimeout(timer);
  }, [markReady]);

  return (
    <>
      <color attach="background" args={['#0b0a09']} />
      <fog attach="fog" args={['#0b0a09', 4.2, 11]} />

      <ambientLight intensity={0.2} />
      <hemisphereLight args={['#c9d8ff', '#241d16', 0.28]} />

      <directionalLight
        position={[-2.4, 3.3, 2.7]}
        intensity={3.1}
        color="#fff1de"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
        shadow-camera-left={-2.4}
        shadow-camera-right={2.4}
        shadow-camera-top={2.4}
        shadow-camera-bottom={-2.4}
        shadow-camera-near={0.5}
        shadow-camera-far={9}
      />
      <directionalLight position={[2.7, 2.1, 1.4]} intensity={0.42} color="#cfdcf2" />
      <directionalLight position={[0.3, 2.6, -2.4]} intensity={1.5} color="#b7cdf2" />
      <pointLight position={[0.25, 1.62, 1.5]} intensity={4} distance={3.2} decay={2} color="#ffe9d5" />
      <spotLight
        position={[-1.5, 2.5, 2.2]}
        angle={0.7}
        penumbra={1}
        intensity={12}
        distance={8}
        color="#ffe7cb"
      />

      <Environment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#fff2df"
          position={[-1.6, 2.4, 2.2]}
          scale={[4, 3, 1]}
          target={[0, 1, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#c2d4f0"
          position={[2.4, 1.8, 1.2]}
          scale={[3, 3, 1]}
          target={[0, 1, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#e8eefc"
          position={[0, 2.4, -2.6]}
          scale={[4, 2, 1]}
          target={[0, 1, 0]}
        />
      </Environment>

      <Office />

      <Character motion={characterMotion} state={state} reducedMotion={reducedMotion} />

      <ContactShadows
        position={[0, 0.006, 0.35]}
        scale={3.4}
        resolution={512}
        blur={2.4}
        opacity={0.5}
        far={1.5}
        color="#000000"
      />

      <CameraRig state={state} reducedMotion={reducedMotion} />
    </>
  );
}
