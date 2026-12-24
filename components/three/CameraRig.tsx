'use client';

import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { CharacterState } from '@/lib/character/store';

interface CameraRigProps {
  state: CharacterState;
  reducedMotion: boolean;
}

const DESKTOP_TARGET = new THREE.Vector3(0.02, 1.02, 0.12);
const NARROW_TARGET = new THREE.Vector3(0.02, 0.92, 0.16);

export default function CameraRig({ state, reducedMotion }: CameraRigProps) {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const interacted = useRef(false);
  const introZoom = useRef(reducedMotion ? 1 : 1.26);

  useEffect(() => {
    const instance = controls.current;
    if (!instance) return;
    const onStart = () => {
      interacted.current = true;
    };
    instance.addEventListener('start', onStart);
    return () => instance.removeEventListener('start', onStart);
  }, []);

  useFrame((_, delta) => {
    const instance = controls.current;
    if (!instance) return;
    const dt = Math.min(delta, 0.05);

    const aspect = size.width / Math.max(1, size.height);
    const narrow = THREE.MathUtils.clamp(aspect / 1.55, 0.66, 1.08);
    const baseDistance = 2.18 / Math.pow(narrow, 0.85);

    if (!reducedMotion && introZoom.current > 1) {
      introZoom.current = THREE.MathUtils.damp(introZoom.current, 1, 1.5, dt);
    }

    const stateZoom = state === 'talking' || state === 'greeting' ? 0.94 : state === 'thinking' ? 0.97 : 1;
    const desiredTarget = (aspect < 0.85 ? NARROW_TARGET : DESKTOP_TARGET).clone();
    if (state === 'typing') desiredTarget.z += 0.05;

    instance.target.lerp(desiredTarget, 1 - Math.exp(-3 * dt));

    if (!interacted.current) {
      const offset = camera.position.clone().sub(instance.target);
      const distance = offset.length();
      const desired = baseDistance * stateZoom * introZoom.current;
      const next = THREE.MathUtils.damp(distance, desired, 2.4, dt);
      camera.position.copy(instance.target).add(offset.setLength(next));
    }

    instance.update();
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.055}
      rotateSpeed={0.5}
      zoomSpeed={0.6}
      minDistance={1.6}
      maxDistance={5.0}
      minPolarAngle={1.05}
      maxPolarAngle={1.58}
      minAzimuthAngle={-0.62}
      maxAzimuthAngle={0.58}
      target={[DESKTOP_TARGET.x, DESKTOP_TARGET.y, DESKTOP_TARGET.z]}
    />
  );
}
