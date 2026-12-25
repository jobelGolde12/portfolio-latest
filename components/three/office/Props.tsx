'use client';

import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { LAMP_WARM } from '@/lib/character/palette';
import { createDarkSteelMaterial, createPlasticMaterial } from '@/lib/three/materials';
import { useQuality } from '@/lib/three/quality';
import { getCottonTextures, seededRandom, withRepeat } from '@/lib/three/textures';

/* ── small helpers ───────────────────────────────────────────────────────── */

function Rod({
  from,
  to,
  radius,
  material,
  castShadow,
}: {
  from: [number, number, number];
  to: [number, number, number];
  radius: number;
  material: THREE.Material;
  castShadow?: boolean;
}) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize(),
    );
    return { position: mid, quaternion: q, length: dir.length() };
  }, [from, to]);

  return (
    <mesh position={position} quaternion={quaternion} material={material} castShadow={castShadow}>
      <cylinderGeometry args={[radius, radius, length, 14]} />
    </mesh>
  );
}

function createLeafGeometry(): THREE.BufferGeometry {
  const segX = 4;
  const segY = 9;
  const width = 0.064;
  const length = 0.245;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= segY; iy += 1) {
    const t = iy / segY;
    const halfWidth = Math.sin(Math.min(1, t * 1.12) * Math.PI) * width * 0.5 * (1 - t * 0.22);
    const y = t * length;
    // Leaf arches gently backward then droops at the tip.
    const arch = Math.sin(t * Math.PI * 0.8) * 0.05 - t * t * 0.07;
    for (let ix = 0; ix <= segX; ix += 1) {
      const s = ix / segX;
      const x = (s - 0.5) * 2 * halfWidth;
      const centreFold = (1 - Math.abs(s - 0.5) * 2) * 0.011;
      const edgeDroop = Math.abs(s - 0.5) * 0.03 * t;
      positions.push(x, y, arch + centreFold - edgeDroop);
      uvs.push(s, t);
    }
  }
  for (let iy = 0; iy < segY; iy += 1) {
    for (let ix = 0; ix < segX; ix += 1) {
      const a = iy * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

interface LeafSpec {
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
  scale: THREE.Vector3;
  phase: number;
}

/* ── desk props ──────────────────────────────────────────────────────────── */

export default function Props() {
  const { profile } = useQuality();

  const steel = useMemo(() => createDarkSteelMaterial('#1c1d20'), []);
  const blackPlastic = useMemo(() => createPlasticMaterial('#17191d', 0.44), []);
  const paperMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#ded7c8', roughness: 0.88, metalness: 0 }),
    [],
  );
  const inkMaterial = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#111317', roughness: 0.3, metalness: 0.4, clearcoat: 0.4 }),
    [],
  );
  const ceramic = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#ddd5c8',
        roughness: 0.34,
        metalness: 0,
        clearcoat: 0.6,
        clearcoatRoughness: 0.25,
        envMapIntensity: 0.8,
      }),
    [],
  );
  const coffee = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#22150c', roughness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
    [],
  );
  const leatherCover = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#292420',
        roughness: 0.64,
        metalness: 0,
      }),
    [],
  );
  const phoneScreen = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#05070b',
        roughness: 0.06,
        metalness: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.4,
      }),
    [],
  );
  const phoneFrame = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#3a3e44', roughness: 0.28, metalness: 0.85, clearcoat: 0.3 }),
    [],
  );

  /* Desk lamp: fabric shade outside, warm reflector inside */
  const lampShade = useMemo(() => {
    const material = new THREE.MeshPhysicalMaterial({
      color: '#2a241d',
      roughness: 0.78,
      metalness: 0.06,
      clearcoat: 0.08,
      clearcoatRoughness: 0.6,
      // A lit shade glows faintly from the inside; keep it warm, not white.
      emissive: new THREE.Color(LAMP_WARM),
      emissiveIntensity: 0.16,
      side: THREE.DoubleSide,
      envMapIntensity: 0.5,
    });
    const cotton = getCottonTextures();
    material.normalMap = withRepeat(cotton.normalMap, 6, 3);
    material.normalScale = new THREE.Vector2(0.4, 0.4);
    return material;
  }, []);
  const lampReflector = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#f4e3c8',
        roughness: 0.55,
        metalness: 0,
        emissive: new THREE.Color('#ffdcb0'),
        emissiveIntensity: 0.55,
        side: THREE.BackSide,
      }),
    [],
  );
  const bulbMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffe2bb',
        emissive: new THREE.Color('#ffd9a8'),
        emissiveIntensity: 3.2,
        roughness: 0.4,
      }),
    [],
  );

  /* Plant */
  const potMaterial = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#2e2a26', roughness: 0.62, metalness: 0, clearcoat: 0.15 }),
    [],
  );
  const soilMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#1c140e', roughness: 1, metalness: 0 }),
    [],
  );
  const stoneMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#4a4741', roughness: 0.92, metalness: 0 }),
    [],
  );
  const stemMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#3c3a22', roughness: 0.85, metalness: 0 }),
    [],
  );
  const leafMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        roughness: 0.56,
        metalness: 0,
        sheen: 0.35,
        sheenColor: new THREE.Color('#9dbb88'),
        sheenRoughness: 0.7,
        clearcoat: 0.15,
        clearcoatRoughness: 0.5,
        side: THREE.DoubleSide,
        envMapIntensity: 0.5,
      }),
    [],
  );
  const lampCable = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.02, 0.01, 0.03),
        new THREE.Vector3(0.16, 0.006, 0.12),
        new THREE.Vector3(0.3, 0.005, 0.2),
        new THREE.Vector3(0.42, 0.004, 0.35),
      ]),
    [],
  );
  const leafGeometry = useMemo(() => createLeafGeometry(), []);
  const leafCount = profile.leafCount;
  const leafData = useMemo(() => {
    const random = seededRandom(8080);
    const specs: LeafSpec[] = [];
    const palette = ['#3c5a39', '#476540', '#324d34', '#557347', '#3f5c3c'];
    for (let index = 0; index < leafCount; index += 1) {
      const angle = index * 2.39996 + (random() - 0.5) * 0.7;
      const tilt = 0.45 + random() * 0.85;
      const roll = (random() - 0.5) * 0.7;
      const height = 0.34 + random() * 0.32;
      const radius = 0.025 + random() * 0.05;
      const scale = 0.72 + random() * 0.5;
      const quat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(tilt, angle, roll, 'YXZ'),
      );
      // Non-uniform width so leaves are not one stamped shape.
      const width = scale * (0.78 + random() * 0.5);
      specs.push({
        pos: new THREE.Vector3(Math.cos(angle) * radius, height, Math.sin(angle) * radius),
        quat,
        scale: new THREE.Vector3(width, scale * (0.9 + random() * 0.25), width),
        phase: random() * Math.PI * 2,
      });
    }
    const colors = specs.map((_, index) => new THREE.Color(palette[index % palette.length]));
    return { specs, colors };
  }, [leafCount]);
  const leafSpecs = leafData.specs;

  const leavesRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const deltaQuat = useMemo(() => new THREE.Quaternion(), []);
  const deltaEuler = useMemo(() => new THREE.Euler(), []);

  useLayoutEffect(() => {
    const mesh = leavesRef.current;
    if (!mesh) return;
    const { specs, colors } = leafData;
    specs.forEach((spec, index) => {
      dummy.position.copy(spec.pos);
      dummy.quaternion.copy(spec.quat);
      dummy.scale.copy(spec.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, colors[index]);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [leafData, dummy]);

  useFrame((state) => {
    if (!profile.plantSway) return;
    const mesh = leavesRef.current;
    if (!mesh) return;
    const time = state.clock.elapsedTime;
    leafSpecs.forEach((spec, index) => {
      const sway =
        Math.sin(time * 0.85 + spec.phase) * 0.03 + Math.sin(time * 1.6 + spec.phase * 2) * 0.014;
      deltaEuler.set(sway * 0.55, 0, sway);
      deltaQuat.setFromEuler(deltaEuler);
      dummy.position.copy(spec.pos);
      dummy.quaternion.copy(spec.quat).multiply(deltaQuat);
      dummy.scale.copy(spec.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  const deskY = 0.758;

  return (
    <group>
      {/* ── Coffee mug ─────────────────────────────────────────────────── */}
      <group position={[-0.52, deskY, 0.62]} rotation={[0, 0.45, 0]}>
        <mesh position={[0, 0.048, 0]} castShadow receiveShadow material={ceramic}>
          <cylinderGeometry args={[0.041, 0.035, 0.096, 32]} />
        </mesh>
        <mesh position={[0, 0.0965, 0]} rotation={[-Math.PI / 2, 0, 0]} material={coffee}>
          <circleGeometry args={[0.0365, 28]} />
        </mesh>
        <mesh position={[0, 0.097, 0]} rotation={[Math.PI / 2, 0, 0]} material={ceramic}>
          <torusGeometry args={[0.0395, 0.0032, 8, 28]} />
        </mesh>
        <mesh position={[0.053, 0.05, 0]} rotation={[0, 0, Math.PI / 2.3]} castShadow material={ceramic}>
          <torusGeometry args={[0.024, 0.0052, 8, 20, Math.PI * 1.05]} />
        </mesh>
      </group>

      {/* ── Notebook and pen ───────────────────────────────────────────── */}
      <group position={[-0.37, deskY, 0.41]} rotation={[0, 0.26, 0]}>
        <RoundedBox args={[0.21, 0.01, 0.15]} radius={0.003} smoothness={2} position={[0, 0.005, 0]} castShadow receiveShadow material={leatherCover} />
        <RoundedBox args={[0.2, 0.008, 0.141]} radius={0.002} smoothness={2} position={[0.004, 0.011, 0]} castShadow material={paperMaterial} />
        <RoundedBox args={[0.202, 0.0015, 0.143]} radius={0.002} smoothness={1} position={[0.004, 0.016, 0]} material={leatherCover} />
        {/* Pen resting on the notebook */}
        <group position={[0.012, 0.021, 0.03]} rotation={[0, 0.5, Math.PI / 2]}>
          <mesh castShadow material={inkMaterial}>
            <cylinderGeometry args={[0.0046, 0.0046, 0.138, 14]} />
          </mesh>
          <mesh position={[0, 0.076, 0]} material={steel}>
            <coneGeometry args={[0.0042, 0.018, 12]} />
          </mesh>
          <mesh position={[0, 0.055, 0.0055]} material={steel}>
            <boxGeometry args={[0.0025, 0.036, 0.003]} />
          </mesh>
        </group>
      </group>

      {/* ── Smartphone ─────────────────────────────────────────────────── */}
      <group position={[-0.72, deskY, 0.49]} rotation={[0, -0.3, 0]}>
        <RoundedBox args={[0.073, 0.0075, 0.152]} radius={0.007} smoothness={4} position={[0, 0.0038, 0]} castShadow material={phoneFrame} />
        <RoundedBox args={[0.066, 0.0012, 0.143]} radius={0.004} smoothness={3} position={[0, 0.0075, 0]} material={phoneScreen} />
      </group>

      {/* ── Peripheral papers ──────────────────────────────────────────── */}
      <group position={[-0.68, deskY, 0.82]} rotation={[0, -0.12, 0]}>
        <mesh position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={paperMaterial}>
          <planeGeometry args={[0.21, 0.297]} />
        </mesh>
        <mesh position={[0.02, 0.0022, 0.012]} rotation={[-Math.PI / 2, 0, 0.09]} castShadow receiveShadow material={paperMaterial}>
          <planeGeometry args={[0.21, 0.297]} />
        </mesh>
        <mesh position={[-0.015, 0.0034, -0.02]} rotation={[-Math.PI / 2, 0, -0.07]} castShadow receiveShadow material={paperMaterial}>
          <planeGeometry args={[0.21, 0.297]} />
        </mesh>
      </group>

      {/* ── Wireless mouse ─────────────────────────────────────────────── */}
      <group position={[0.47, deskY, 0.42]} rotation={[0, -0.18, 0]}>
        <RoundedBox args={[0.062, 0.032, 0.104]} radius={0.022} smoothness={5} position={[0, 0.016, 0]} castShadow receiveShadow material={blackPlastic} />
        <mesh position={[0, 0.031, 0.02]} rotation={[0, 0, Math.PI / 2]} material={steel}>
          <cylinderGeometry args={[0.0062, 0.0062, 0.011, 14]} />
        </mesh>
        <mesh position={[0, 0.033, 0.03]} rotation={[Math.PI / 2, 0, 0]} material={blackPlastic}>
          <torusGeometry args={[0.011, 0.0008, 6, 20]} />
        </mesh>
      </group>

      {/* ── Desk lamp with warm practical light ────────────────────────── */}
      <group position={[0.86, deskY, 0.86]}>
        <mesh position={[0, 0.009, 0]} castShadow receiveShadow material={steel}>
          <cylinderGeometry args={[0.085, 0.092, 0.018, 32]} />
        </mesh>
        <mesh position={[0, 0.02, 0]} material={steel}>
          <cylinderGeometry args={[0.014, 0.02, 0.024, 20]} />
        </mesh>
        <Rod from={[0, 0.02, 0]} to={[-0.035, 0.46, 0]} radius={0.0075} material={steel} castShadow />
        <mesh position={[-0.035, 0.46, 0]} material={steel}>
          <sphereGeometry args={[0.014, 16, 12]} />
        </mesh>
        <Rod from={[-0.035, 0.46, 0]} to={[-0.155, 0.41, -0.085]} radius={0.0065} material={steel} castShadow />
        <mesh position={[-0.155, 0.41, -0.085]} material={steel}>
          <sphereGeometry args={[0.012, 16, 12]} />
        </mesh>
        {/* Shade: outer fabric cone with a rim, inner reflector, bulb */}
        <group position={[-0.155, 0.355, -0.085]} rotation={[-0.22, 0.3, 0]}>
          <mesh castShadow material={lampShade}>
            <cylinderGeometry args={[0.04, 0.082, 0.115, 36, 1, true]} />
          </mesh>
          <mesh material={lampReflector} position={[-0.001, 0.001, 0]}> 
            <cylinderGeometry args={[0.0385, 0.0795, 0.113, 36, 1, true]} />
          </mesh>
          {/* Bottom rim so the shade edge is not paper-thin */}
          <mesh position={[0, -0.0575, 0]} rotation={[Math.PI / 2, 0, 0]} material={steel}>
            <torusGeometry args={[0.081, 0.0035, 8, 36]} />
          </mesh>
          <mesh position={[0, 0.055, 0]} material={steel}>
            <cylinderGeometry args={[0.038, 0.038, 0.006, 24]} />
          </mesh>
          <mesh position={[0, 0.01, 0]} material={bulbMaterial}>
            <sphereGeometry args={[0.016, 18, 14]} />
          </mesh>
        </group>
        <pointLight position={[-0.155, 0.3, -0.085]} intensity={1.15} distance={3.2} decay={2} color={LAMP_WARM} />
        {/* Cable from the base to the desk edge */}
        <mesh castShadow material={blackPlastic}>
          <tubeGeometry args={[lampCable, 20, 0.0032, 6, false]} />
        </mesh>
      </group>

      {/* ── Floor plant ────────────────────────────────────────────────── */}
      <group position={[-1.32, 0, -0.42]}>
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow material={potMaterial}>
          <cylinderGeometry args={[0.17, 0.125, 0.32, 36]} />
        </mesh>
        <mesh position={[0, 0.322, 0]} rotation={[Math.PI / 2, 0, 0]} material={potMaterial}>
          <torusGeometry args={[0.163, 0.012, 10, 36]} />
        </mesh>
        <mesh position={[0, 0.3, 0]} scale={[1, 0.16, 1]} material={soilMaterial}>
          <sphereGeometry args={[0.152, 24, 16]} />
        </mesh>
        {/* A few stones on the soil surface */}
        {Array.from({ length: 7 }, (_, index) => {
          const angle = index * 2.1;
          const radius = 0.03 + (index % 3) * 0.03;
          return (
            <mesh
              key={`stone-${index}`}
              position={[Math.cos(angle) * radius, 0.315 + (index % 2) * 0.004, Math.sin(angle) * radius]}
              scale={[0.012 + (index % 3) * 0.004, 0.007, 0.011]}
              material={stoneMaterial}
              castShadow
            >
              <sphereGeometry args={[1, 10, 8]} />
            </mesh>
          );
        })}
        <Rod from={[0.02, 0.31, 0]} to={[0.08, 0.78, 0.02]} radius={0.007} material={stemMaterial} castShadow />
        <Rod from={[-0.03, 0.31, 0.02]} to={[-0.12, 0.7, -0.03]} radius={0.006} material={stemMaterial} castShadow />
        <Rod from={[0.0, 0.31, -0.04]} to={[-0.01, 0.66, -0.11]} radius={0.006} material={stemMaterial} castShadow />
        <instancedMesh
          key={leafCount}
          ref={leavesRef}
          args={[leafGeometry, leafMaterial, leafCount]}
          castShadow
          receiveShadow
        />
      </group>
    </group>
  );
}
