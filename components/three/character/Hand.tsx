'use client';

import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { CharacterMotion } from '@/lib/character/store';
import { createNailMaterial, createSkinMaterial } from '@/lib/three/materials';

interface HandProps {
  side: 1 | -1;
  motion: CharacterMotion;
  reducedMotion: boolean;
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

export default function Hand({ side, motion, reducedMotion }: HandProps) {
  const skinMaterial = useMemo(() => createSkinMaterial(), []);
  const nailMaterial = useMemo(() => createNailMaterial(), []);

  const joints = useRef<(THREE.Group | null)[][]>([[],[],[],[],[]]);
  const wrist = useRef<THREE.Group>(null);
  const thumbCurl = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const time = performance.now() * 0.001;
    // Typing while the UI asks for it, or brief natural typing during an idle glance.
    const activity = Math.min(1, motion.typing + motion.glance * 0.65);
    const motionScale = reducedMotion ? 0.3 : 1;

    FINGERS.forEach((finger, fingerIndex) => {
      const chain = joints.current[fingerIndex];
      const phase = time * (6.4 + fingerIndex * 0.9) + fingerIndex * 1.7 + (side > 0 ? 0 : 2.1);
      // A key press is a quick curl, then a relaxed release.
      const press = Math.pow(Math.max(0, Math.sin(phase)), 5) * 0.62;
      // Idle micro-movement: fingers settle very slightly instead of freezing.
      const idle =
        (Math.sin(time * 0.72 + fingerIndex * 1.35 + (side > 0 ? 0 : 2.2)) * 0.5 + 0.5) *
        0.035 *
        motionScale;
      const target = finger.rest + 0.2 * activity + press * activity + idle;

      chain.forEach((joint, segment) => {
        if (!joint) return;
        const segmentTarget = target * (segment === 0 ? 1 : 0.85);
        joint.rotation.x = damp(joint.rotation.x, segmentTarget, 20, dt);
      });
    });

    if (thumbCurl.current) {
      thumbCurl.current.rotation.x = damp(
        thumbCurl.current.rotation.x,
        0.35 + 0.2 * activity + Math.sin(time * 0.6 + side) * 0.012,
        10,
        dt,
      );
    }

    if (wrist.current) {
      const wobble = activity > 0.4 ? Math.sin(time * 1.6 + side) * 0.035 * motionScale : 0;
      wrist.current.rotation.z = damp(wrist.current.rotation.z, side * -0.06 + wobble, 6, dt);
      wrist.current.rotation.y = damp(wrist.current.rotation.y, side * 0.1, 6, dt);
    }
  });

  return (
    <group ref={wrist}>
      {/* Palm and back of hand */}
      <RoundedBox
        args={[0.068, 0.078, 0.026]}
        radius={0.011}
        smoothness={4}
        position={[0, -0.041, 0]}
        castShadow
        material={skinMaterial}
      />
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
          {/* Knuckle bump */}
          <mesh material={skinMaterial} position={[0, 0.001, 0.004]} scale={[1, 0.72, 1]}>
            <sphereGeometry args={[finger.radius * 1.04, 12, 10]} />
          </mesh>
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
                {/* Fingernail on the back of the fingertip */}
                <RoundedBox
                  args={[finger.radius * 1.15, finger.radius * 1.35, 0.0022]}
                  radius={0.0009}
                  smoothness={2}
                  position={[0, -(finger.lengths[2] + finger.radius * 0.18), finger.radius * 0.72]}
                  rotation={[-0.14, 0, 0]}
                  material={nailMaterial}
                />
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
                <RoundedBox
                  args={[0.0094, 0.0105, 0.0022]}
                  radius={0.0009}
                  smoothness={2}
                  position={[0, -0.0245, 0.0054]}
                  rotation={[-0.12, 0, 0]}
                  material={nailMaterial}
                />
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
