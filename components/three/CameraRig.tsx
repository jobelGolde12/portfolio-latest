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

const BASE_TARGET = new THREE.Vector3(0, 1.0, 0.12);

export default function CameraRig({ state, reducedMotion }: CameraRigProps) {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const interacted = useRef(false);
  const introZoom = useRef(reducedMotion ? 1 : 1.35);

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
    const narrow = THREE.MathUtils.clamp(aspect / 1.45, 0.72, 1.1);
    const baseDistance = 1.95 / Math.pow(narrow, 0.9);

    if (!reducedMotion && introZoom.current > 1) {
      introZoom.current = THREE.MathUtils.damp(introZoom.current, 1, 1.6, dt);
    }

    const stateZoom = state === 'talking' || state === 'greeting' ? 0.955 : 1;
    const desiredTarget = BASE_TARGET.clone();
    if (state === 'typing') desiredTarget.z += 0.06;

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
      dampingFactor={0.06}
      rotateSpeed={0.55}
      zoomSpeed={0.55}
      minDistance={1.7}
      maxDistance={4.6}
      minPolarAngle={1.12}
      maxPolarAngle={1.62}
      minAzimuthAngle={-0.62}
      maxAzimuthAngle={0.52}
      target={[BASE_TARGET.x, BASE_TARGET.y, BASE_TARGET.z]}
    />
  );
}
