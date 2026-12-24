'use client';

import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { SKIN } from '@/lib/character/palette';
import type { CharacterMotion } from '@/lib/character/store';

interface HandProps {
  side: 1 | -1;
  motion: CharacterMotion;
}

interface FingerSpec {
  x: number;
  z: number;
  lengths: [number, number, number];
  radius: number;
  rest: number;
  spread: number;
}

const FINGERS: FingerSpec[] = [
  { x: 0.027, z: 0.001, lengths: [0.029, 0.025, 0.02], radius: 0.0098, rest: 0.42, spread: 0.05 },
  { x: 0.009, z: 0.003, lengths: [0.032, 0.027, 0.021], radius: 0.0102, rest: 0.46, spread: 0.01 },
  { x: -0.009, z: 0.002, lengths: [0.029, 0.025, 0.02], radius: 0.0097, rest: 0.52, spread: -0.04 },
  { x: -0.026, z: 0, lengths: [0.024, 0.02, 0.017], radius: 0.0086, rest: 0.58, spread: -0.09 },
];

const damp = THREE.MathUtils.damp;

export default function Hand({ side, motion }: HandProps) {
  const skinMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: SKIN,
        roughness: 0.64,
        metalness: 0,
        clearcoat: 0.05,
        clearcoatRoughness: 0.75,
      }),
    [],
  );

  const joints = useRef<(THREE.Group | null)[][]>([[],[],[],[],[]]);
  const wrist = useRef<THREE.Group>(null);
  const thumbCurl = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const typing = motion.typing;
    const time = performance.now() * 0.001;

    FINGERS.forEach((finger, fingerIndex) => {
      const chain = joints.current[fingerIndex];
      const phase = time * (6.4 + fingerIndex * 0.9) + fingerIndex * 1.7 + (side > 0 ? 0 : 2.1);
      // A key press is a quick curl, then a relaxed release.
      const press = Math.pow(Math.max(0, Math.sin(phase)), 5) * 0.62;
      const target = finger.rest + 0.22 * typing + press * typing;

      chain.forEach((joint, segment) => {
        if (!joint) return;
        const segmentTarget = target * (segment === 0 ? 1 : 0.85);
        joint.rotation.x = damp(joint.rotation.x, segmentTarget, 20, dt);
      });
    });

    if (thumbCurl.current) {
      thumbCurl.current.rotation.x = damp(thumbCurl.current.rotation.x, 0.35 + 0.2 * typing, 10, dt);
    }

    if (wrist.current) {
      const wobble = motion.typing > 0.4 ? Math.sin(time * 1.6 + side) * 0.035 : 0;
      wrist.current.rotation.z = damp(wrist.current.rotation.z, side * -0.06 + wobble, 6, dt);
      wrist.current.rotation.y = damp(wrist.current.rotation.y, side * 0.1, 6, dt);
    }
  });

  return (
    <group ref={wrist}>
      {/* Palm */}
      <RoundedBox args={[0.068, 0.078, 0.026]} radius={0.011} smoothness={4} position={[0, -0.041, 0]} castShadow material={skinMaterial} />
      {/* Knuckle mass and wrist blend */}
      <mesh material={skinMaterial} position={[0, -0.078, 0.001]} scale={[0.033, 0.012, 0.013]}>
        <sphereGeometry args={[1, 16, 12]} />
      </mesh>
      <mesh material={skinMaterial} position={[0, -0.004, 0]} scale={[0.03, 0.014, 0.023]}>
        <sphereGeometry args={[1, 16, 12]} />
      </mesh>

      {FINGERS.map((finger, fingerIndex) => (
        <group
          key={fingerIndex}
          position={[side * finger.x, -0.081, finger.z]}
          rotation={[0, 0, side * finger.spread]}
        >
          <group
            ref={(node) => {
              joints.current[fingerIndex][0] = node;
            }}
          >
            <mesh material={skinMaterial} position={[0, -finger.lengths[0] / 2, 0]} castShadow>
              <capsuleGeometry args={[finger.radius, finger.lengths[0], 3, 10]} />
            </mesh>
            <group
              position={[0, -finger.lengths[0], 0]}
              ref={(node) => {
                joints.current[fingerIndex][1] = node;
              }}
            >
              <mesh material={skinMaterial} position={[0, -finger.lengths[1] / 2, 0]} castShadow>
                <capsuleGeometry args={[finger.radius * 0.92, finger.lengths[1], 3, 10]} />
              </mesh>
              <group
                position={[0, -finger.lengths[1], 0]}
                ref={(node) => {
                  joints.current[fingerIndex][2] = node;
                }}
              >
                <mesh material={skinMaterial} position={[0, -finger.lengths[2] / 2, 0]} castShadow>
                  <capsuleGeometry args={[finger.radius * 0.82, finger.lengths[2], 3, 10]} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      ))}

      {/* Thumb */}
      <group position={[side * 0.034, -0.028, 0.004]} rotation={[0, 0, side * 0.75]}>
        <group
          ref={(node) => {
            joints.current[4][0] = node;
          }}
        >
          <group ref={thumbCurl}>
            <mesh material={skinMaterial} position={[0, -0.016, 0]} castShadow>
              <capsuleGeometry args={[0.0105, 0.026, 3, 10]} />
            </mesh>
            <group
              position={[0, -0.03, 0]}
              ref={(node) => {
                joints.current[4][1] = node;
              }}
            >
              <mesh material={skinMaterial} position={[0, -0.013, 0]} castShadow>
                <capsuleGeometry args={[0.0095, 0.022, 3, 10]} />
              </mesh>
              <group
                position={[0, -0.025, 0]}
                ref={(node) => {
                  joints.current[4][2] = node;
                }}
              >
                <mesh material={skinMaterial} position={[0, -0.009, 0]} castShadow>
                  <capsuleGeometry args={[0.0085, 0.017, 3, 10]} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
