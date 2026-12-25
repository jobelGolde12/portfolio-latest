'use client';

import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { useEffect } from 'react';
import { characterMotion } from '@/lib/character/channel';
import { useCharacter } from '@/lib/character/store';
import { useQuality } from '@/lib/three/quality';
import CameraRig from './CameraRig';
import Character from './character/CharacterRoot';
import PostFx from './effects/PostFx';
import Office from './Office';

interface SceneProps {
  reducedMotion: boolean;
}

export default function Scene({ reducedMotion }: SceneProps) {
  const { state, markReady } = useCharacter();
  const { profile } = useQuality();

  useEffect(() => {
    const timer = window.setTimeout(() => markReady(), 420);
    return () => window.clearTimeout(timer);
  }, [markReady]);

  return (
    <>
      <color attach="background" args={['#070707']} />
      <fog attach="fog" args={['#0a0908', 4.6, 12]} />

      {/* ── Ambient base: very low so env + lights shape the room ─────── */}
      <ambientLight intensity={0.07} color="#cfd8e8" />
      <hemisphereLight args={['#aebfe0', '#241c14', 0.16]} />

      {/* ── Key light: soft warm-neutral spot from front-left above ───── */}
      <spotLight
        position={[-1.9, 2.55, 2.6]}
        angle={0.58}
        penumbra={0.9}
        intensity={30}
        distance={9}
        decay={2}
        color="#ffe6cf"
        castShadow
        shadow-mapSize={[profile.shadowMapSize, profile.shadowMapSize]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.035}
        shadow-camera-near={0.5}
        shadow-camera-far={9}
        shadow-radius={4}
      />

      {/* ── Fill: subtle cool fill from camera-right ───────────────────── */}
      <directionalLight position={[2.6, 2.0, 2.4]} intensity={0.42} color="#c4d4ee" />

      {/* ── Eye light: soft neutral front fill so the face reads in the dark ── */}
      <pointLight position={[0.5, 1.55, 1.6]} intensity={0.75} distance={2.8} decay={2} color="#ffe4cd" />

      {/* ── Rim: cool separation light from behind-right ───────────────── */}
      <directionalLight position={[1.5, 2.4, -2.6]} intensity={1.9} color="#a9c4ff" />

      {/* ── Window light from the left wall ────────────────────────────── */}
      <directionalLight position={[-2.4, 1.9, 0.8]} intensity={0.62} color="#9db8e8" />

      {/* ── Bounce: warm floor/desk bounce into the left shadow side ────── */}
      <pointLight position={[-1.05, 0.42, 1.05]} intensity={0.5} distance={3.2} decay={2} color="#b98354" />
      {/* ── Wall wash so the slat wall does not fall into a black void ─── */}
      <pointLight position={[-1.75, 1.75, -1.15]} intensity={0.7} distance={3.4} decay={2} color="#e0b183" />
      <pointLight position={[-2.2, 1.5, 0.1]} intensity={0.5} distance={3.2} decay={2} color="#8aa4cc" />

      {/* ── Environment for reflections (no remote HDRI) ───────────────── */}
      <Environment resolution={profile.envResolution} frames={1} environmentIntensity={0.55}>
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#fff0dc"
          position={[-1.8, 2.4, 2.2]}
          scale={[3.6, 2.6, 1]}
          target={[0, 1, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#bcd2f2"
          position={[2.4, 1.8, 1.2]}
          scale={[3, 3, 1]}
          target={[0, 1, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.45}
          color="#a9c4ff"
          position={[0.6, 2.2, -2.6]}
          scale={[3.4, 1.8, 1]}
          target={[0, 1, 0]}
        />
        <Lightformer
          form="circle"
          intensity={1.4}
          color="#ffb677"
          position={[1.2, 1.4, 1.4]}
          scale={0.5}
          target={[0.6, 1.0, 0.7]}
        />
        <Lightformer
          form="rect"
          intensity={0.35}
          color="#7f95b8"
          position={[-2.6, 1.6, 0.3]}
          scale={[1.2, 1.8, 1]}
          target={[0, 1, 0]}
        />
      </Environment>

      <Office />

      <Character motion={characterMotion} state={state} reducedMotion={reducedMotion} />

      {/* Dense soft grounding shadows (baked once for performance) */}
      <ContactShadows
        position={[0, 0.006, 0.4]}
        scale={4.4}
        resolution={profile.contactShadowResolution}
        blur={2.3}
        opacity={0.48}
        far={1.7}
        frames={1}
        color="#000000"
      />

      {profile.postprocess && <PostFx profile={profile} />}

      <CameraRig state={state} reducedMotion={reducedMotion} />
    </>
  );
}
