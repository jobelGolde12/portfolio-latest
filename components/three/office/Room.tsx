'use client';

import { RoundedBox } from '@react-three/drei';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createDarkSteelMaterial,
  createFloorMaterial,
  createGlassMaterial,
  createWallMaterial,
} from '@/lib/three/materials';
import { getCottonTextures, getLeatherTextures, getPrintTexture, getWoodTextures, seededRandom, withRepeat } from '@/lib/three/textures';

const SLAT_COUNT = 28;
const SLAT_START_X = -1.7;
const SLAT_PITCH = 0.11;

export default function Room() {
  const floorMaterial = useMemo(() => createFloorMaterial(), []);
  const wallMaterial = useMemo(() => createWallMaterial(), []);
  const trimMaterial = useMemo(() => createDarkSteelMaterial('#171614'), []);
  const glassMaterial = useMemo(() => createGlassMaterial(0.09), []);

  /* Acoustic slat wall */
  const slatRef = useRef<THREE.InstancedMesh>(null);
  const slatGeometry = useMemo(() => new RoundedBoxGeometry(0.052, 2.26, 0.038, 3, 0.005), []);
  const slatMaterial = useMemo(() => {
    const wood = getWoodTextures();
    const material = new THREE.MeshPhysicalMaterial({
      color: '#e6d6c4',
      roughness: 0.82,
      metalness: 0,
      clearcoat: 0.12,
      clearcoatRoughness: 0.5,
      envMapIntensity: 0.6,
    });
    material.map = withRepeat(wood.map, 2.4, 0.55, 4, Math.PI / 2);
    material.roughnessMap = withRepeat(wood.roughnessMap, 2.4, 0.55, 4, Math.PI / 2);
    material.normalMap = withRepeat(wood.normalMap, 2.4, 0.55, 4, Math.PI / 2);
    material.normalScale = new THREE.Vector2(0.5, 0.5);
    return material;
  }, []);

  useLayoutEffect(() => {
    const mesh = slatRef.current;
    if (!mesh) return;
    const random = seededRandom(31415);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let index = 0; index < SLAT_COUNT; index += 1) {
      dummy.position.set(SLAT_START_X + index * SLAT_PITCH, 1.28, -1.69);
      // Tiny per-slat irregularity so the wall does not look procedurally perfect.
      dummy.rotation.set((random() - 0.5) * 0.008, (random() - 0.5) * 0.01, (random() - 0.5) * 0.006);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      const tone = 0.8 + random() * 0.2;
      color.setRGB(tone, tone * 0.96, tone * 0.9);
      mesh.setColorAt(index, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);

  const backingMaterial = useMemo(() => {
    const cotton = getCottonTextures();
    return new THREE.MeshStandardMaterial({
      color: '#151210',
      roughness: 0.96,
      metalness: 0,
      normalMap: withRepeat(cotton.normalMap, 8, 6),
    });
  }, []);

  const rugMaterial = useMemo(() => {
    const cotton = getCottonTextures();
    const material = new THREE.MeshPhysicalMaterial({
      color: '#1b1a18',
      roughness: 1,
      metalness: 0,
      sheen: 0.4,
      sheenColor: new THREE.Color('#3a3530'),
      sheenRoughness: 0.9,
    });
    material.map = withRepeat(cotton.map, 10, 8);
    material.roughnessMap = withRepeat(cotton.roughnessMap, 10, 8);
    material.normalMap = withRepeat(cotton.normalMap, 10, 8);
    material.normalScale = new THREE.Vector2(0.6, 0.6);
    return material;
  }, []);

  const printTexture = useMemo(() => getPrintTexture(), []);
  const frameMaterial = useMemo(() => {
    const leather = getLeatherTextures();
    const material = new THREE.MeshStandardMaterial({
      color: '#191613',
      roughness: 0.55,
      metalness: 0.08,
      normalMap: withRepeat(leather.normalMap, 3, 3),
    });
    return material;
  }, []);

  const windowPaneMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0d141d',
        emissive: new THREE.Color('#6f8cb5'),
        emissiveIntensity: 0.52,
        roughness: 0.9,
        metalness: 0,
      }),
    [],
  );

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={floorMaterial}>
        <planeGeometry args={[16, 16]} />
      </mesh>

      {/* Rug under the desk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0.55]} receiveShadow material={rugMaterial}>
        <planeGeometry args={[3.3, 2.5]} />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, 1.6, -1.75]} receiveShadow material={wallMaterial}>
        <planeGeometry args={[8, 3.2]} />
      </mesh>

      {/* Side walls */}
      <mesh position={[-2.65, 1.6, 0.7]} rotation={[0, Math.PI / 2, 0]} receiveShadow material={wallMaterial}>
        <planeGeometry args={[6.5, 3.2]} />
      </mesh>
      <mesh position={[3.45, 1.6, 0.7]} rotation={[0, -Math.PI / 2, 0]} receiveShadow material={wallMaterial}>
        <planeGeometry args={[6.5, 3.2]} />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0.4, 3.0, 0.75]} rotation={[Math.PI / 2, 0, 0]} material={wallMaterial}>
        <planeGeometry args={[8.2, 6.5]} />
      </mesh>

      {/* Acoustic slat wall: dark backing panel + beveled wood slats with shadow gaps */}
      <RoundedBox args={[3.24, 2.34, 0.03]} radius={0.006} smoothness={2} position={[-0.2, 1.3, -1.73]} receiveShadow material={backingMaterial} />
      <instancedMesh
        ref={slatRef}
        args={[slatGeometry, slatMaterial, SLAT_COUNT]}
        castShadow
        receiveShadow
        frustumCulled={false}
      />

      {/* Baseboard / skirting */}
      <RoundedBox args={[8, 0.1, 0.032]} radius={0.005} smoothness={2} position={[0, 0.05, -1.733]} receiveShadow material={trimMaterial} />

      {/* Warm cove strip above the slat wall */}
      <mesh position={[-0.2, 2.5, -1.67]}>
        <boxGeometry args={[3.16, 0.03, 0.035]} />
        <meshStandardMaterial color="#0b0a09" emissive="#ffd2a0" emissiveIntensity={0.9} roughness={0.6} />
      </mesh>

      {/* Recessed ceiling strip */}
      <mesh position={[0, 2.985, -1.1]}>
        <boxGeometry args={[3.1, 0.02, 0.07]} />
        <meshStandardMaterial color="#0b0a09" emissive="#ffd9b0" emissiveIntensity={1.05} roughness={0.5} />
      </mesh>

      {/* Window on the left wall with frame, mullions and blinds */}
      <group position={[-2.625, 1.55, 0.32]} rotation={[0, Math.PI / 2, 0]}>
        <mesh material={windowPaneMaterial}>
          <planeGeometry args={[1.18, 1.74]} />
        </mesh>
        {/* Frame */}
        <RoundedBox args={[1.3, 0.07, 0.09]} radius={0.01} smoothness={2} position={[0, 0.9, 0.03]} material={trimMaterial} castShadow />
        <RoundedBox args={[1.3, 0.07, 0.09]} radius={0.01} smoothness={2} position={[0, -0.9, 0.03]} material={trimMaterial} castShadow />
        <RoundedBox args={[0.07, 1.86, 0.09]} radius={0.01} smoothness={2} position={[-0.63, 0, 0.03]} material={trimMaterial} castShadow />
        <RoundedBox args={[0.07, 1.86, 0.09]} radius={0.01} smoothness={2} position={[0.63, 0, 0.03]} material={trimMaterial} castShadow />
        {/* Mullions */}
        <RoundedBox args={[0.03, 1.74, 0.04]} radius={0.006} smoothness={2} position={[0, 0, 0.025]} material={trimMaterial} />
        <RoundedBox args={[1.18, 0.03, 0.04]} radius={0.006} smoothness={2} position={[0, 0.15, 0.025]} material={trimMaterial} />
        {/* Sill */}
        <RoundedBox args={[1.44, 0.045, 0.16]} radius={0.01} smoothness={2} position={[0, -0.935, 0.06]} material={trimMaterial} castShadow receiveShadow />
        {/* Blinds covering the top third */}
        {Array.from({ length: 10 }, (_, index) => (
          <RoundedBox
            key={`blind-${index}`}
            args={[1.14, 0.008, 0.052]}
            radius={0.003}
            smoothness={1}
            position={[0, 0.86 - index * 0.062, 0.07]}
            rotation={[0.36, 0, 0]}
            material={trimMaterial}
          />
        ))}
      </group>

      {/* Framed print on the right section of the back wall */}
      <group position={[1.98, 1.62, -1.72]}>
        {/* Frame body — sits slightly off the wall for a real shadow gap */}
        <RoundedBox args={[0.56, 0.72, 0.032]} radius={0.006} smoothness={3} position={[0, 0, 0]} castShadow material={frameMaterial} />
        {/* Mat board */}
        <RoundedBox args={[0.5, 0.66, 0.016]} radius={0.003} smoothness={2} position={[0, 0, 0.016]}>
          <meshStandardMaterial color="#d6cdbc" roughness={0.92} />
        </RoundedBox>
        {/* Artwork print */}
        <mesh position={[0, 0, 0.026]}>
          <planeGeometry args={[0.42, 0.57]} />
          <meshStandardMaterial map={printTexture} roughness={0.72} metalness={0} />
        </mesh>
        {/* Glass with subtle reflections */}
        <mesh position={[0, 0, 0.031]} material={glassMaterial}>
          <planeGeometry args={[0.44, 0.59]} />
        </mesh>
      </group>
    </group>
  );
}
