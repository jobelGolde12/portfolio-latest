'use client';

import { RoundedBox } from '@react-three/drei';
import { useMemo } from 'react';
import { createDarkSteelMaterial, createLeatherMaterial, createWoodMaterial } from '@/lib/three/materials';

/**
 * Premium studio desk.
 * Desk group sits at world z = 0.62. Top surface is at world y = 0.758.
 */
export default function Desk() {
  const topMaterial = useMemo(() => createWoodMaterial('#cbc6c0', [2.2, 0.95], 0.06), []);
  const steelMaterial = useMemo(() => createDarkSteelMaterial('#1b1c1f'), []);
  const matMaterial = useMemo(() => createLeatherMaterial('#151515'), []);

  return (
    <group position={[0, 0, 0.62]}>
      {/* Wood slab — bevelled edges, 5 cm thick */}
      <RoundedBox
        args={[1.86, 0.05, 0.72]}
        radius={0.012}
        smoothness={5}
        position={[0, 0.733, 0]}
        castShadow
        receiveShadow
        material={topMaterial}
      />

      {/* Leather desk mat with stitched edge */}
      <RoundedBox
        args={[0.74, 0.002, 0.36]}
        radius={0.001}
        smoothness={2}
        position={[0.05, 0.759, -0.12]}
        receiveShadow
        material={matMaterial}
      />

      {/* Under-top frame / apron */}
      <RoundedBox
        args={[1.6, 0.06, 0.5]}
        radius={0.01}
        smoothness={2}
        position={[0, 0.678, 0]}
        castShadow
        receiveShadow
        material={steelMaterial}
      />

      {/* Cable tray at the back */}
      <RoundedBox
        args={[1.05, 0.028, 0.06]}
        radius={0.008}
        smoothness={2}
        position={[0, 0.64, -0.22]}
        material={steelMaterial}
      />

      {/* Steel trestle legs */}
      {([-1, 1] as const).map((side) => (
        <group key={`desk-frame-${side}`} position={[side * 0.78, 0, 0]}>
          {([-1, 1] as const).map((depth) => (
            <RoundedBox
              key={`leg-${side}-${depth}`}
              args={[0.05, 0.69, 0.05]}
              radius={0.009}
              smoothness={3}
              position={[0, 0.365, depth * 0.245]}
              castShadow
              receiveShadow
              material={steelMaterial}
            />
          ))}
          <RoundedBox
            args={[0.06, 0.03, 0.6]}
            radius={0.008}
            smoothness={2}
            position={[0, 0.025, 0]}
            castShadow
            receiveShadow
            material={steelMaterial}
          />
          <RoundedBox
            args={[0.045, 0.04, 0.56]}
            radius={0.008}
            smoothness={2}
            position={[0, 0.662, 0]}
            material={steelMaterial}
          />
        </group>
      ))}

      {/* Cross stretcher */}
      <RoundedBox
        args={[1.52, 0.035, 0.035]}
        radius={0.008}
        smoothness={2}
        position={[0, 0.1, -0.245]}
        material={steelMaterial}
      />
    </group>
  );
}
