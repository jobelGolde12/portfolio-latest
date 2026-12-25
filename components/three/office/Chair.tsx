'use client';

import { RoundedBox } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import {
  createAluminiumMaterial,
  createDarkSteelMaterial,
  createPlasticMaterial,
} from '@/lib/three/materials';

function makeUpholstery(color: string) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.82,
    metalness: 0,
    sheen: 0.35,
    sheenColor: new THREE.Color('#4d4f55'),
    sheenRoughness: 0.8,
    clearcoat: 0.06,
    clearcoatRoughness: 0.6,
    envMapIntensity: 0.45,
  });
}

export default function Chair() {
  const leather = useMemo(() => makeUpholstery('#17181c'), []);
  const leatherBack = useMemo(() => makeUpholstery('#141519'), []);
  const steel = useMemo(() => createDarkSteelMaterial('#24262a'), []);
  const chrome = useMemo(() => createAluminiumMaterial('#8f959d'), []);
  const rubber = useMemo(() => createPlasticMaterial('#101113', 0.78), []);
  const frame = useMemo(() => createPlasticMaterial('#1b1c20', 0.5), []);

  return (
    <group position={[0, 0, 0.02]}>
      {/* Five-star base */}
      {Array.from({ length: 5 }, (_, index) => {
        const angle = (index / 5) * Math.PI * 2;
        return (
          <group key={`wheel-${index}`} rotation={[0, angle, 0]}>
            <RoundedBox
              args={[0.045, 0.026, 0.3]}
              radius={0.008}
              smoothness={2}
              position={[0, 0.078, 0.155]}
              castShadow
              material={frame}
            />
            <mesh position={[0, 0.036, 0.31]} castShadow material={rubber}>
              <sphereGeometry args={[0.031, 16, 12]} />
            </mesh>
            <mesh position={[0, 0.062, 0.31]} material={steel}>
              <cylinderGeometry args={[0.014, 0.018, 0.02, 12]} />
            </mesh>
          </group>
        );
      })}

      {/* Hub and gas lift */}
      <mesh position={[0, 0.11, 0]} castShadow material={steel}>
        <cylinderGeometry args={[0.052, 0.062, 0.075, 24]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow material={chrome}>
        <cylinderGeometry args={[0.022, 0.022, 0.18, 20]} />
      </mesh>
      <mesh position={[0, 0.34, 0]} castShadow material={steel}>
        <cylinderGeometry args={[0.03, 0.026, 0.16, 20]} />
      </mesh>

      {/* Seat pan + cushion with a front lip */}
      <RoundedBox
        args={[0.5, 0.065, 0.48]}
        radius={0.028}
        smoothness={4}
        position={[0, 0.435, 0.01]}
        castShadow
        receiveShadow
        material={frame}
      />
      <RoundedBox
        args={[0.48, 0.08, 0.46]}
        radius={0.038}
        smoothness={5}
        position={[0, 0.462, 0.012]}
        castShadow
        receiveShadow
        material={leather}
      />
      {/* Front lip, so the cushion looks soft where the knees rest */}
      <mesh position={[0, 0.448, 0.235]} rotation={[0.15, 0, 0]} scale={[0.2, 0.026, 0.03]} material={leather} castShadow>
        <sphereGeometry args={[1, 20, 12]} />
      </mesh>
      {/* Subtle seat stitching seams */}
      <mesh position={[0, 0.5, 0.012]} rotation={[-Math.PI / 2, 0, 0]} material={rubber}>
        <torusGeometry args={[0.215, 0.0016, 4, 40]} />
      </mesh>
      <mesh position={[0, 0.501, 0.012]} rotation={[-Math.PI / 2, 0, 0]} material={rubber}>
        <torusGeometry args={[0.16, 0.0012, 4, 32]} />
      </mesh>

      {/* Back support spine */}
      <RoundedBox
        args={[0.07, 0.34, 0.05]}
        radius={0.015}
        smoothness={3}
        position={[0, 0.62, -0.225]}
        rotation={[-0.12, 0, 0]}
        castShadow
        material={frame}
      />

      {/* Lower backrest: a curved shell, not a flat slab */}
      <group position={[0, 0.75, -0.245]} rotation={[-0.12, 0, 0]}>
        <RoundedBox
          args={[0.44, 0.46, 0.085]}
          radius={0.038}
          smoothness={5}
          castShadow
          receiveShadow
          material={leatherBack}
        />
        {/* Lumbar pad */}
        <RoundedBox
          args={[0.35, 0.16, 0.04]}
          radius={0.024}
          smoothness={4}
          position={[0, -0.1, 0.05]}
          castShadow
          material={leatherBack}
        />
        {/* Vertical seam pair and a lower stitch line */}
        {([-1, 1] as const).map((side) => (
          <mesh key={`back-seam-${side}`} position={[side * 0.1, 0.03, 0.045]} material={rubber}>
            <boxGeometry args={[0.0016, 0.36, 0.0016]} />
          </mesh>
        ))}
        <mesh position={[0, -0.185, 0.045]} material={rubber}>
          <boxGeometry args={[0.3, 0.0016, 0.0016]} />
        </mesh>
      </group>

      {/* Headrest, separated by a real gap so the chair reads as a chair */}
      <group position={[0, 1.1, -0.275]} rotation={[-0.2, 0, 0]}>
        <RoundedBox
          args={[0.3, 0.18, 0.075]}
          radius={0.03}
          smoothness={5}
          castShadow
          receiveShadow
          material={leatherBack}
        />
        <mesh position={[0, 0, 0.04]} material={rubber}>
          <boxGeometry args={[0.22, 0.0016, 0.0016]} />
        </mesh>
      </group>
      {/* Headrest support column */}
      <RoundedBox
        args={[0.05, 0.13, 0.032]}
        radius={0.012}
        smoothness={3}
        position={[0, 1.0, -0.27]}
        rotation={[-0.14, 0, 0]}
        castShadow
        material={frame}
      />

      {/* Armrests: post, hinge and a soft pad */}
      {([-1, 1] as const).map((side) => (
        <group key={`arm-${side}`} position={[side * 0.305, 0, 0]}>
          <RoundedBox
            args={[0.03, 0.28, 0.045]}
            radius={0.01}
            smoothness={2}
            position={[0, 0.29, 0.04]}
            castShadow
            material={frame}
          />
          <mesh position={[0, 0.44, 0.04]} rotation={[0, 0, Math.PI / 2]} material={steel} castShadow>
            <cylinderGeometry args={[0.013, 0.013, 0.05, 14]} />
          </mesh>
          <RoundedBox
            args={[0.072, 0.034, 0.26]}
            radius={0.016}
            smoothness={4}
            position={[0, 0.462, 0.025]}
            castShadow
            material={leather}
          />
          {/* Pad stitching line */}
          <mesh position={[0, 0.478, 0.025]} material={rubber}>
            <boxGeometry args={[0.048, 0.0014, 0.2]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
