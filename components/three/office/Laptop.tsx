'use client';

import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { characterMotion } from '@/lib/character/channel';
import { createAluminiumMaterial, createPlasticMaterial } from '@/lib/three/materials';
import { getScreenTexture } from '@/lib/three/textures';

interface LaptopProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
}

const KEY_ROWS = 5;
const KEY_COLS = 14;

export default function Laptop({
  position = [0.07, 0.759, 0.5],
  rotation = [0, 0.04, 0],
}: LaptopProps) {
  const aluminium = useMemo(() => createAluminiumMaterial('#a7adb5'), []);
  const deckMaterial = useMemo(() => createAluminiumMaterial('#8d939b'), []);
  const keyMaterial = useMemo(() => createPlasticMaterial('#15171b', 0.66), []);
  const plateMaterial = useMemo(() => createPlasticMaterial('#0c0d10', 0.52), []);
  const bezelMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#08090b',
        roughness: 0.24,
        metalness: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      }),
    [],
  );
  const rubberMaterial = useMemo(() => createPlasticMaterial('#0b0b0c', 0.85), []);
  const lidEdgeMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#7f858d',
        roughness: 0.42,
        metalness: 0.85,
        clearcoat: 0.2,
        clearcoatRoughness: 0.3,
        envMapIntensity: 0.9,
      }),
    [],
  );

  const screenTexture = useMemo(() => {
    const base = getScreenTexture().clone();
    base.wrapS = THREE.RepeatWrapping;
    base.repeat.x = -1;
    base.offset.x = 1;
    base.needsUpdate = true;
    return base;
  }, []);

  const screenMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#0c1017',
        map: screenTexture,
        emissive: new THREE.Color('#cfe2ff'),
        emissiveMap: screenTexture,
        emissiveIntensity: 0.95,
        roughness: 0.15,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.15,
      }),
    [screenTexture],
  );

  const screenLight = useRef<THREE.PointLight>(null);
  const screenMeshMaterial = useRef(screenMaterial);

  /* Keyboard: one instanced mesh of keycaps. */
  const keysRef = useRef<THREE.InstancedMesh>(null);
  const keyPositions = useMemo(() => {
    const positions: [number, number][] = [];
    for (let row = 0; row < KEY_ROWS; row += 1) {
      for (let col = 0; col < KEY_COLS; col += 1) {
        // Bottom row leaves a gap for the spacebar.
        if (row === KEY_ROWS - 1 && col >= 4 && col <= 9) continue;
        const x = -0.1235 + col * 0.019;
        const z = 0.095 - row * 0.019;
        positions.push([x, z]);
      }
    }
    return positions;
  }, []);

  useLayoutEffect(() => {
    const mesh = keysRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    keyPositions.forEach(([x, z], index) => {
      dummy.position.set(x, 0.0182, z);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [keyPositions]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const activity = Math.min(1, characterMotion.typing + characterMotion.glance * 0.5);
    const flicker =
      0.93 + Math.sin(time * 2.3) * 0.03 + Math.sin(time * 7.7) * 0.015 + activity * 0.05;
    screenMeshMaterial.current.emissiveIntensity = 0.95 * flicker;
    if (screenLight.current) screenLight.current.intensity = 0.44 * flicker;
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Rubber feet */}
      {([
        [-0.14, -0.095],
        [0.14, -0.095],
        [-0.14, 0.095],
        [0.14, 0.095],
      ] as [number, number][]).map(([x, z]) => (
        <mesh key={`foot-${x}-${z}`} position={[x, 0.001, z]} material={rubberMaterial}>
          <cylinderGeometry args={[0.008, 0.008, 0.002, 12]} />
        </mesh>
      ))}

      {/* Aluminium base */}
      <RoundedBox
        args={[0.34, 0.014, 0.235]}
        radius={0.005}
        smoothness={4}
        position={[0, 0.009, 0]}
        castShadow
        receiveShadow
        material={aluminium}
      />

      {/* Keyboard well */}
      <RoundedBox
        args={[0.286, 0.0018, 0.106]}
        radius={0.001}
        smoothness={2}
        position={[0, 0.0163, 0.058]}
        material={plateMaterial}
      />
      {/* Keycaps */}
      <instancedMesh
        ref={keysRef}
        args={[undefined, undefined, keyPositions.length]}
        castShadow
        material={keyMaterial}
      >
        <boxGeometry args={[0.0155, 0.0028, 0.0155]} />
      </instancedMesh>
      {/* Spacebar */}
      <RoundedBox
        args={[0.108, 0.0028, 0.0155]}
        radius={0.001}
        smoothness={1}
        position={[0, 0.0182, 0.019]}
        material={keyMaterial}
      />
      {/* Trackpad */}
      <RoundedBox
        args={[0.108, 0.0016, 0.062]}
        radius={0.001}
        smoothness={2}
        position={[0, 0.0163, -0.064]}
        material={deckMaterial}
      />

      {/* Hinge */}
      <mesh position={[0, 0.014, 0.104]} rotation={[0, 0, Math.PI / 2]} material={deckMaterial} castShadow>
        <cylinderGeometry args={[0.0075, 0.0075, 0.3, 18]} />
      </mesh>

      {/* Hinge barrel end caps */}
      {([-0.148, 0.148] as const).map((x) => (
        <mesh key={`hinge-cap-${x}`} position={[x, 0.014, 0.104]} rotation={[0, 0, Math.PI / 2]} material={rubberMaterial}>
          <cylinderGeometry args={[0.0082, 0.0082, 0.004, 16]} />
        </mesh>
      ))}

      {/* Lid: tilted back 17°, screen faces the user (-z) */}
      <group position={[0, 0.016, 0.104]} rotation={[0.3, 0, 0]}>
        <RoundedBox
          args={[0.34, 0.225, 0.0065]}
          radius={0.005}
          smoothness={4}
          position={[0, 0.1125, 0]}
          castShadow
          receiveShadow
          material={aluminium}
        />
        {/* Lid edge highlight line, so the thin edge catches light */}
        <mesh position={[0, 0.1125, 0.0038]} material={lidEdgeMaterial}>
          <boxGeometry args={[0.334, 0.219, 0.0006]} />
        </mesh>
        {/* Screen bezel / glass edge */}
        <RoundedBox
          args={[0.326, 0.207, 0.002]}
          radius={0.001}
          smoothness={2}
          position={[0, 0.1125, -0.004]}
          material={bezelMaterial}
        />
        {/* Display */}
        <mesh
          position={[0, 0.1125, -0.0055]}
          rotation={[0, Math.PI, 0]}
          material={screenMaterial}
        >
          <planeGeometry args={[0.302, 0.186]} />
        </mesh>
        {/* Webcam */}
        <mesh position={[0, 0.209, -0.0053]} rotation={[Math.PI / 2, 0, 0]} material={rubberMaterial}>
          <cylinderGeometry args={[0.0022, 0.0022, 0.001, 10]} />
        </mesh>
      </group>

      {/* Cool screen glow — positioned just in front of the display */}
      <pointLight
        ref={screenLight}
        position={[0, 0.14, 0.08]}
        intensity={0.44}
        distance={1.6}
        decay={2}
        color="#8fb4ff"
      />
    </group>
  );
}
