'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  createEyelidGeometry,
  createIrisGeometry,
  createLashGeometry,
  createLipGeometry,
  createMouthGeometry,
  createNoseGeometry,
  createTeethGeometry,
  EYE,
  noseHeight,
  skinAt,
} from '@/lib/character/faceGeometry';
import { createHairStrandGeometry, createScalpGeometry } from '@/lib/character/hairGeometry';
import { createHeadGeometry } from '@/lib/character/headGeometry';
import { SKIN, SKIN_DEEP } from '@/lib/character/palette';
import type { CharacterMotion } from '@/lib/character/store';
import { createScalpMaterial, createStrandMaterial } from '@/lib/three/hairMaterial';
import { createLipMaterial, createSkinMaterial } from '@/lib/three/materials';
import { useQuality } from '@/lib/three/quality';
import { getIrisTexture } from '@/lib/three/textures';

interface HeadProps {
  motion: CharacterMotion;
  reducedMotion: boolean;
}

const damp = THREE.MathUtils.damp;

export default function Head({ motion, reducedMotion }: HeadProps) {
  const { profile } = useQuality();
  const headGeometry = useMemo(
    () => createHeadGeometry(profile.headSegments[0], profile.headSegments[1]),
    [profile.headSegments],
  );
  const scalpGeometry = useMemo(
    () => createScalpGeometry(profile.headSegments[0], profile.headSegments[1]),
    [profile.headSegments],
  );
  const strandGeometry = useMemo(
    () => createHairStrandGeometry(profile.hairStrands, profile.hairSegments),
    [profile.hairStrands, profile.hairSegments],
  );

  const skinMaterial = useMemo(() => createSkinMaterial(SKIN), []);
  const lipMaterial = useMemo(() => createLipMaterial(), []);
  const scleraMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#c4b8a9',
        roughness: 0.34,
        metalness: 0,
        clearcoat: 0.5,
        clearcoatRoughness: 0.2,
        sheen: 0.3,
        sheenColor: new THREE.Color('#f6d7ca'),
        envMapIntensity: 0.8,
      }),
    [],
  );
  const irisMaterial = useMemo(() => {
    const iris = getIrisTexture();
    return new THREE.MeshPhysicalMaterial({
      map: iris,
      roughness: 0.22,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.2,
    });
  }, []);
  const pupilMaterial = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#050404', roughness: 0.1, clearcoat: 1 }),
    [],
  );
  const corneaMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        roughness: 0.03,
        metalness: 0,
        transparent: true,
        opacity: 0.04,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.0,
        depthWrite: false,
      }),
    [],
  );
  const catchlightMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.34,
        toneMapped: false,
      }),
    [],
  );
  const teethMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#d8d2c6', roughness: 0.45, metalness: 0 }),
    [],
  );
  const glassesMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#0c0b0a', roughness: 0.58, metalness: 0.12 }),
    [],
  );
  const scalpMaterial = useMemo(() => createScalpMaterial(), []);
  const strandMaterial = useMemo(() => createStrandMaterial(), []);
  const browMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#17120f',
        roughness: 0.92,
        metalness: 0,
      }),
    [],
  );
  const lashMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#140e0b',
        roughness: 0.85,
        metalness: 0,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const earInnerMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: SKIN_DEEP, roughness: 0.85, metalness: 0 }),
    [],
  );

  const face = useMemo(
    () => ({
      lids: ([-1, 1] as const).map((side) => createEyelidGeometry(side)),
      lashes: ([-1, 1] as const).map((side) => createLashGeometry(side)),
      iris: createIrisGeometry(),
      nose: createNoseGeometry(),
      mouth: createMouthGeometry(),
      teeth: createTeethGeometry(),
      upperLip: createLipGeometry('upper'),
      lowerLip: createLipGeometry('lower'),
      // Where each nostril shadow sits, tucked under the tip of the nose.
      nostrils: ([-1, 1] as const).map((side): [number, number, number] => [
        side * 0.0052,
        -0.0172,
        skinAt(side * 0.0052, -0.0172).z + noseHeight(side * 0.0052, -0.0158) - 0.0012,
      ]),
    }),
    [],
  );
  useEffect(
    () => () => {
      [...face.lids, ...face.lashes, face.iris, face.nose, face.mouth, face.teeth, face.upperLip, face.lowerLip]
        .forEach((geometry) => geometry.dispose());
    },
    [face],
  );

  const eyeLeft = useRef<THREE.Group>(null);
  const eyeRight = useRef<THREE.Group>(null);
  // Meshes whose morph target closes the eyes or opens the mouth.
  const lidMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const mouthMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const browLeft = useRef<THREE.Group>(null);
  const browRight = useRef<THREE.Group>(null);
  const teethRef = useRef<THREE.Mesh | null>(null);

  const blink = useRef({
    value: 0,
    next: 1.8,
    phase: 'wait' as 'wait' | 'closing' | 'opening',
    queue: 0,
    long: false,
  });
  const smoothMouth = useRef(0);
  const smoothGaze = useRef({ x: 0, y: 0 });
  const saccade = useRef({ x: 0, y: 0, tx: 0, ty: 0, next: 1.6 });

  useEffect(() => {
    return () => {
      headGeometry.dispose();
    };
  }, [headGeometry]);

  useEffect(() => () => scalpGeometry.dispose(), [scalpGeometry]);
  useEffect(() => () => strandGeometry.dispose(), [strandGeometry]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const time = performance.now() * 0.001;

    // --- blinking: randomized intervals, occasional long / double blink ---
    const state = blink.current;
    state.next -= dt;
    if (state.phase === 'wait' && state.next <= 0) {
      state.phase = 'closing';
      const roll = Math.random();
      state.long = roll < 0.12;
      state.queue = roll > 0.86 ? 1 : 0;
    }
    if (state.phase === 'closing') {
      state.value = Math.min(1, state.value + dt * (state.long ? 8 : 10));
      if (state.value >= 1) state.phase = 'opening';
    } else if (state.phase === 'opening') {
      state.value = Math.max(0, state.value - dt * (state.long ? 4.6 : 7));
      if (state.value <= 0) {
        if (state.queue > 0) {
          state.queue -= 1;
          state.phase = 'wait';
          state.next = 0.09 + Math.random() * 0.05;
        } else {
          state.phase = 'wait';
          state.long = false;
          state.next = 2.2 + Math.random() * 3.4;
        }
      }
    }

    lidMeshes.current.forEach((mesh) => {
      if (mesh?.morphTargetInfluences) mesh.morphTargetInfluences[0] = state.value;
    });

    // --- mouth: speech envelope (with fallback when audio is muted) ------
    let targetMouth = 0;
    if (motion.speaking) {
      if (motion.mouth > 0.01) {
        targetMouth = motion.mouth;
      } else {
        const syllA = Math.sin(time * 10.7) * 0.5 + 0.5;
        const syllB = Math.sin(time * 16.3 + 1.1) * 0.5 + 0.5;
        const phrase = Math.sin(time * 1.9 + 0.4) > -0.55 ? 1 : 0.22;
        targetMouth = Math.min(1, (0.1 + syllA * 0.55 + syllB * 0.32) * phrase);
      }
    }
    smoothMouth.current = damp(smoothMouth.current, targetMouth, 20, dt);
    const open = smoothMouth.current;

    mouthMeshes.current.forEach((mesh) => {
      if (mesh?.morphTargetInfluences) mesh.morphTargetInfluences[0] = open;
    });
    // Teeth stay hidden behind the lips until the mouth actually opens.
    if (teethRef.current) teethRef.current.visible = open > 0.07;

    // --- gaze: pointer gaze + micro-saccades + laptop attention ---------
    const gazeX = THREE.MathUtils.clamp(motion.gazeX, -1, 1);
    const gazeY = THREE.MathUtils.clamp(motion.gazeY, -1, 1);
    smoothGaze.current.x = damp(smoothGaze.current.x, gazeX, 4.5, dt);
    smoothGaze.current.y = damp(smoothGaze.current.y, gazeY, 4.5, dt);

    const sac = saccade.current;
    if (!reducedMotion) {
      sac.next -= dt;
      if (sac.next <= 0) {
        sac.tx = (Math.random() - 0.5) * 0.5;
        sac.ty = (Math.random() - 0.5) * 0.34;
        sac.next = 1.4 + Math.random() * 2.6;
      }
      sac.x = damp(sac.x, sac.tx, 16, dt);
      sac.y = damp(sac.y, sac.ty, 16, dt);
    }

    const laptopLook = THREE.MathUtils.clamp(motion.lookLaptop + motion.glance * 0.85, 0, 1);
    const eyeYaw =
      smoothGaze.current.x * 0.2 + sac.x * 0.12 + laptopLook * 0.06;
    const eyePitch =
      smoothGaze.current.y * 0.12 + sac.y * 0.08 + laptopLook * 0.24;

    if (eyeLeft.current) {
      eyeLeft.current.rotation.y = damp(eyeLeft.current.rotation.y, eyeYaw, 12, dt);
      eyeLeft.current.rotation.x = damp(eyeLeft.current.rotation.x, eyePitch, 12, dt);
    }
    if (eyeRight.current) {
      eyeRight.current.rotation.y = damp(eyeRight.current.rotation.y, eyeYaw, 12, dt);
      eyeRight.current.rotation.x = damp(eyeRight.current.rotation.x, eyePitch, 12, dt);
    }

    // --- brows ----------------------------------------------------------
    const lift =
      (motion.speaking ? 0.0022 * (0.5 + 0.5 * Math.sin(time * 1.6)) : 0) +
      motion.greeting * 0.0024 +
      open * 0.0012;
    if (browLeft.current) {
      browLeft.current.position.y = damp(browLeft.current.position.y, 0.036 + lift, 6, dt);
    }
    if (browRight.current) {
      browRight.current.position.y = damp(
        browRight.current.position.y,
        0.0375 + lift * 0.85,
        6,
        dt,
      );
    }

  });

  return (
    <group>
      {/* Skull and face — no self-shadowing, so the brow never blackens the eyes */}
      <mesh geometry={headGeometry} material={skinMaterial} castShadow />

      {/* Hair: a soft-edged scalp layer under thousands of individual strands */}
      <mesh geometry={scalpGeometry} material={scalpMaterial} castShadow />
      <mesh geometry={strandGeometry} material={strandMaterial} />

      {/* Ears with inner concha detail */}
      {([-1, 1] as const).map((side) => (
        <group key={`ear-${side}`} position={[side * 0.083, 0.001, -0.012]} rotation={[0, side * 0.5, side * 0.08]}>
          <mesh material={skinMaterial} scale={[0.0085, 0.023, 0.014]} castShadow receiveShadow>
            <sphereGeometry args={[1, 24, 18]} />
          </mesh>
          <mesh material={earInnerMaterial} position={[side * -0.0005, -0.002, 0.0065]} scale={[0.0045, 0.013, 0.006]}> 
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
        </group>
      ))}

      {/* Neck plug: wider than the jaw base so the head-to-neck join is a smooth
          shadow line instead of a ragged intersection. */}
      <mesh material={skinMaterial} position={[0, -0.062, -0.01]} scale={[0.043, 0.052, 0.043]} receiveShadow>
        <sphereGeometry args={[1, 24, 18]} />
      </mesh>

      {/* Eyes: a rotating eyeball behind fixed, blinking lids */}
      {([-1, 1] as const).map((side, index) => (
        <group key={`eye-${side}`}>
          <group ref={side === -1 ? eyeLeft : eyeRight} position={[side * EYE.x, EYE.y, EYE.z]}>
            <mesh material={scleraMaterial}>
              <sphereGeometry args={[EYE.radius, 40, 30]} />
            </mesh>
            <mesh geometry={face.iris} material={irisMaterial} />
            <mesh material={pupilMaterial} position={[0, 0, EYE.radius + 0.0003]}>
              <circleGeometry args={[0.0024, 24]} />
            </mesh>
            <mesh material={catchlightMaterial} position={[0.0022, 0.0024, EYE.radius + 0.0004]}>
              <circleGeometry args={[0.0007, 12]} />
            </mesh>
            <mesh material={corneaMaterial}>
              <sphereGeometry args={[EYE.radius + 0.0004, 40, 30]} />
            </mesh>
          </group>
          <mesh
            ref={(mesh) => { lidMeshes.current[index * 2] = mesh; }}
            args={[face.lids[index], skinMaterial]}
          />
          <mesh
            ref={(mesh) => { lidMeshes.current[index * 2 + 1] = mesh; }}
            args={[face.lashes[index], lashMaterial]}
          />
        </group>
      ))}

      {/* Brows — gentle horizontal arcs with a tapered tail, slightly asymmetric */}
      {([-1, 1] as const).map((side) => (
        <group
          key={`brow-${side}`}
          ref={side === -1 ? browLeft : browRight}
          position={[0, side === -1 ? 0.036 : 0.0375, 0]}
        >
          <mesh
            material={browMaterial}
            position={[side * 0.032, 0.0012, 0.0885]}
            rotation={[0.12, side * -0.26, Math.PI / 2 - side * 0.06]}
            scale={[1, 1, 0.62]}
          >
            <capsuleGeometry args={[0.0034, 0.028, 4, 12]} />
          </mesh>
          <mesh
            material={browMaterial}
            position={[side * 0.049, -0.0014, 0.0785]}
            rotation={[0.12, side * -0.4, Math.PI / 2 - side * 0.34]}
            scale={[1, 1, 0.55]}
          >
            <capsuleGeometry args={[0.0026, 0.013, 4, 10]} />
          </mesh>
        </group>
      ))}

      {/* Glasses — thin matte acetate rims, matching the reference portrait.
          Kept low-contrast so they frame the eyes instead of drawing white rings. */}
      <group position={[0, 0.0155, 0.1]}>
        {([-1, 1] as const).map((side) => (
          <mesh key={`rim-${side}`} position={[side * 0.0335, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={glassesMaterial}>
            <torusGeometry args={[0.0206, 0.0007, 6, 32]} />
          </mesh>
        ))}
        <mesh position={[0, 0.0015, 0]} rotation={[0, 0, Math.PI / 2]} material={glassesMaterial}>
          <cylinderGeometry args={[0.0008, 0.0008, 0.023, 8]} />
        </mesh>
        {([-1, 1] as const).map((side) => (
          <mesh key={`temple-${side}`} position={[side * 0.045, -0.001, -0.022]} rotation={[0, side * 0.06, 0]} material={glassesMaterial}>
            <boxGeometry args={[0.0011, 0.0018, 0.045]} />
          </mesh>
        ))}
      </group>

      {/* Nose: one surface blended into the face, with shadowed nostrils */}
      <mesh geometry={face.nose} material={skinMaterial} />
      {face.nostrils.map((position) => (
        <mesh key={position[0]} position={position} scale={[1.25, 0.55, 1]}>
          <sphereGeometry args={[0.0021, 12, 10]} />
          <meshStandardMaterial color="#4a2c20" roughness={0.9} />
        </mesh>
      ))}

      {/* Mouth: lips, the opening between them and the upper teeth */}
      <mesh
        ref={(mesh) => { mouthMeshes.current[0] = mesh; }}
        args={[face.mouth]}
      >
        <meshStandardMaterial color="#3c1618" roughness={0.9} />
      </mesh>
      <mesh
        ref={(mesh) => {
          mouthMeshes.current[1] = mesh;
          teethRef.current = mesh;
        }}
        args={[face.teeth, teethMaterial]}
        visible={false}
      />
      <mesh
        ref={(mesh) => { mouthMeshes.current[2] = mesh; }}
        args={[face.upperLip, lipMaterial]}
      />
      <mesh
        ref={(mesh) => { mouthMeshes.current[3] = mesh; }}
        args={[face.lowerLip, lipMaterial]}
      />
    </group>
  );
}
