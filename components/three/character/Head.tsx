'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  createHairGeometry,
  createHairStrands,
  createHeadGeometry,
} from '@/lib/character/headGeometry';
import { HAIR, SKIN, SKIN_DEEP } from '@/lib/character/palette';
import type { CharacterMotion } from '@/lib/character/store';
import { createLipMaterial, createSkinMaterial } from '@/lib/three/materials';
import { useQuality } from '@/lib/three/quality';
import { getCottonTextures, getIrisTexture, withRepeat } from '@/lib/three/textures';

interface HeadProps {
  motion: CharacterMotion;
  reducedMotion: boolean;
}

const damp = THREE.MathUtils.damp;

/** A few forward-swept fringe clumps soften the hairline silhouette. */


export default function Head({ motion, reducedMotion }: HeadProps) {
  const { profile } = useQuality();
  const headGeometry = useMemo(
    () => createHeadGeometry(profile.headSegments[0], profile.headSegments[1]),
    [profile.headSegments],
  );
  const hairGeometry = useMemo(
    () => createHairGeometry(profile.headSegments[0], profile.headSegments[1]),
    [profile.headSegments],
  );
  const strands = useMemo(() => createHairStrands(profile.hairStrands), [profile.hairStrands]);

  const skinMaterial = useMemo(() => createSkinMaterial(SKIN), []);
  const lipMaterial = useMemo(() => createLipMaterial(), []);
  const scleraMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#d8cec1',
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
        opacity: 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        envMapIntensity: 2.4,
        depthWrite: false,
      }),
    [],
  );
  const catchlightMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.6,
        toneMapped: false,
      }),
    [],
  );
  const hairMaterial = useMemo(() => {
    const material = new THREE.MeshPhysicalMaterial({
      color: HAIR,
      roughness: 0.96,
      metalness: 0.02,
      sheen: 0.7,
      sheenColor: new THREE.Color('#736a60'),
      sheenRoughness: 0.5,
      clearcoat: 0.05,
      clearcoatRoughness: 0.5,
      envMapIntensity: 0.7,
    });
    const cotton = getCottonTextures();
    material.normalMap = withRepeat(cotton.normalMap, 5, 9);
    material.normalScale = new THREE.Vector2(0.55, 0.55);
    return material;
  }, []);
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
        color: '#1c1410',
        roughness: 0.85,
        metalness: 0,
      }),
    [],
  );
  const earInnerMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: SKIN_DEEP, roughness: 0.85, metalness: 0 }),
    [],
  );

  const eyeLeft = useRef<THREE.Group>(null);
  const eyeRight = useRef<THREE.Group>(null);
  const lidLeft = useRef<THREE.Group>(null);
  const lidRight = useRef<THREE.Group>(null);
  const browLeft = useRef<THREE.Group>(null);
  const browRight = useRef<THREE.Group>(null);
  const upperLip = useRef<THREE.Mesh>(null);
  const lowerLip = useRef<THREE.Mesh>(null);
  const mouthCavity = useRef<THREE.Mesh>(null);
  const noseBridge = useRef<THREE.Mesh>(null);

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

  // Hair strands: one instanced mesh, matrices written once.
  const strandsRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = strandsRef.current;
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const direction = new THREE.Vector3();

    strands.forEach((strand, index) => {
      quaternion.set(...strand.quaternion);
      direction.set(0, 1, 0).applyQuaternion(quaternion);
      position.set(...strand.position);
      position.addScaledVector(direction, strand.scale[1] * 0.35);
      scale.set(strand.scale[0], strand.scale[1], strand.scale[2]);
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(index, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [strands]);

  useEffect(() => {
    return () => {
      headGeometry.dispose();
      hairGeometry.dispose();
    };
  }, [headGeometry, hairGeometry]);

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

    const lidAngle = 0.14 + state.value * 0.76;
    if (lidLeft.current) lidLeft.current.rotation.x = lidAngle;
    if (lidRight.current) lidRight.current.rotation.x = lidAngle;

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

    if (mouthCavity.current) {
      mouthCavity.current.scale.set(1, 0.17 + open * 1.9, 1);
      mouthCavity.current.position.y = -0.0555 + open * 0.005;
    }
    if (upperLip.current) {
      upperLip.current.position.y = -0.048 + open * 0.0025;
      upperLip.current.rotation.x = -0.1 - open * 0.12;
    }
    if (lowerLip.current) {
      lowerLip.current.position.y = -0.0635 - open * 0.013;
      lowerLip.current.rotation.x = 0.16 + open * 0.2;
    }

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

    if (noseBridge.current && !reducedMotion) {
      noseBridge.current.scale.y = 1 + Math.sin(time * 1.1) * 0.002;
    }
  });

  return (
    <group>
      {/* Skull and face — no self-shadowing, so the brow never blackens the eyes */}
      <mesh geometry={headGeometry} material={skinMaterial} castShadow />

      {/* Hair shell */}
      <mesh geometry={hairGeometry} material={hairMaterial} castShadow />
      <instancedMesh
        key={strands.length}
        ref={strandsRef}
        args={[undefined, undefined, strands.length]}
        castShadow
      >
        <coneGeometry args={[1, 1, 5, 1]} />
        <meshStandardMaterial color={HAIR} roughness={0.46} metalness={0.06} />
      </instancedMesh>

                  {/* Ears with inner concha detail */}
      {([-1, 1] as const).map((side) => (
        <group key={`ear-${side}`} position={[side * 0.09, 0.002, -0.008]} rotation={[0, side * 0.35, 0]}>
          <mesh material={skinMaterial} scale={[0.011, 0.026, 0.017]} castShadow>
            <sphereGeometry args={[1, 24, 18]} />
          </mesh>
          <mesh material={earInnerMaterial} position={[side * -0.001, -0.002, 0.008]} scale={[0.006, 0.016, 0.008]}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
        </group>
      ))}

      {/* Neck filler so the jaw does not look detached */}
      <mesh material={skinMaterial} position={[0, -0.1, -0.008]} scale={[0.048, 0.045, 0.048]}>
        <sphereGeometry args={[1, 20, 16]} />
      </mesh>

      {/* Ear helix / antihelix detail */}
      {([-1, 1] as const).map((side) => (
        <group key={`ear-helix-${side}`} position={[side * 0.09, 0.002, -0.008]} rotation={[0, side * 0.35, 0]}>
          <mesh material={skinMaterial} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.019, 0.0022, 8, 24]} />
          </mesh>
          <mesh material={skinMaterial} position={[0, -0.004, 0.002]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.012, 0.0018, 6, 20, Math.PI]} />
          </mesh>
        </group>
      ))}

      {/* Nose sidewalls for a more defined bridge */}
      {([-1, 1] as const).map((side) => (
        <mesh key={`nose-wall-${side}`} material={skinMaterial} position={[side * 0.0062, 0.022, 0.095]} scale={[0.004, 0.018, 0.006]}>
          <sphereGeometry args={[1, 12, 10]} />
        </mesh>
      ))}

      {/* Eyes */}
      {([-1, 1] as const).map((side) => {
        const eyeRef = side === -1 ? eyeLeft : eyeRight;
        const lidRef = side === -1 ? lidLeft : lidRight;
        return (
          <group key={`eye-${side}`} position={[side * 0.0335, 0.0155, 0.0755]} scale={[0.88, 1, 1]}>
            <group ref={eyeRef}>
              {/* Sclera */}
              <mesh material={scleraMaterial}>
                <sphereGeometry args={[0.0194, 32, 24]} />
              </mesh>
              {/* Iris — sits just in front of the sclera so it stays visible */}
              <group position={[0, 0, 0.0195]}>
                <mesh material={irisMaterial}>
                  <circleGeometry args={[0.012, 36]} />
                </mesh>
                {/* Pupil */}
                <mesh material={pupilMaterial} position={[0, 0, 0.0004]}>
                  <circleGeometry args={[0.005, 24]} />
                </mesh>
                {/* Small catchlight, offset toward the key light */}
                <mesh material={catchlightMaterial} position={[0.0032, 0.004, 0.0011]}>
                  <circleGeometry args={[0.0009, 12]} />
                </mesh>
              </group>
              {/* Wet cornea shell — catches environment reflections */}
              <mesh material={corneaMaterial}>
                <sphereGeometry args={[0.0203, 32, 24]} />
              </mesh>
            </group>
            {/* Upper eyelid shell with lash line along its front edge */}
            <group ref={lidRef} rotation={[0.14, 0, 0]}>
              <mesh material={skinMaterial}>
                <sphereGeometry args={[0.0206, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.43]} />
              </mesh>
              <mesh material={lashMaterial} position={[0, 0.0046, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.0204, 0.00085, 6, 24, Math.PI]} />
              </mesh>
            </group>
            {/* Lower lid ridge */}
            <mesh material={skinMaterial} position={[0, -0.0092, 0.0115]} scale={[0.0178, 0.0038, 0.0075]}>
              <sphereGeometry args={[1, 16, 12]} />
            </mesh>
            {/* Upper-lid crease */}
            <mesh position={[0, 0.0128, 0.0132]} scale={[0.0182, 0.002, 0.0038]}>
              <sphereGeometry args={[1, 16, 12]} />
              <meshStandardMaterial color="#8a5e42" roughness={1} transparent opacity={0.5} />
            </mesh>
          </group>
        );
      })}

      {/* Brows — gentle horizontal arcs with a tapered tail, slightly asymmetric */}
      {([-1, 1] as const).map((side) => (
        <group
          key={`brow-${side}`}
          ref={side === -1 ? browLeft : browRight}
          position={[0, side === -1 ? 0.036 : 0.0375, 0]}
        >
          <mesh
            material={browMaterial}
            position={[side * 0.031, 0, 0.088]}
            rotation={[0.1, side * -0.28, Math.PI / 2 - side * 0.1]}
          >
            <capsuleGeometry args={[0.0025, 0.03, 4, 10]} />
          </mesh>
          <mesh
            material={browMaterial}
            position={[side * 0.047, -0.0022, 0.0835]}
            rotation={[0.1, side * -0.42, Math.PI / 2 - side * 0.42]}
          >
            <capsuleGeometry args={[0.0018, 0.014, 4, 8]} />
          </mesh>
        </group>
      ))}

      {/* Glasses — thin black rims, matching the reference portrait */}
      <group position={[0, 0.0155, 0.095]}>
        {([-1, 1] as const).map((side) => (
          <mesh key={`rim-${side}`} position={[side * 0.0335, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.0205, 0.0012, 8, 32]} />
            <meshStandardMaterial color="#0a0a0a" roughness={0.35} metalness={0.6} />
          </mesh>
        ))}
        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.001, 0.001, 0.022, 8]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.35} metalness={0.6} />
        </mesh>
        {([-1, 1] as const).map((side) => (
          <mesh key={`temple-${side}`} position={[side * 0.054, -0.002, -0.018]} rotation={[0, side * 0.15, 0]}>
            <boxGeometry args={[0.0012, 0.002, 0.06]} />
            <meshStandardMaterial color="#0a0a0a" roughness={0.35} metalness={0.6} />
          </mesh>
        ))}
      </group>

      {/* Nose */}
      <mesh ref={noseBridge} material={skinMaterial} position={[0, 0.013, 0.094]} rotation={[-0.28, 0, 0]} castShadow>
        <capsuleGeometry args={[0.0076, 0.03, 6, 18]} />
      </mesh>
      <mesh material={skinMaterial} position={[0, -0.0065, 0.097]} scale={[1, 0.88, 1]} castShadow>
        <sphereGeometry args={[0.0102, 24, 18]} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`nostril-${side}`}
          material={skinMaterial}
          position={[side * 0.0102, -0.011, 0.0925]}
          scale={[1, 0.8, 1]}
        >
          <sphereGeometry args={[0.0065, 18, 14]} />
        </mesh>
      ))}
      {([-1, 1] as const).map((side) => (
        <mesh key={`nostril-dark-${side}`} position={[side * 0.0056, -0.0142, 0.0955]} rotation={[0.3, 0, 0]}>
          <sphereGeometry args={[0.0022, 12, 10]} />
          <meshStandardMaterial color="#6b4632" roughness={0.9} />
        </mesh>
      ))}

      {/* Mouth — cavity plus two lips; opens during speech */}
      <mesh ref={mouthCavity} position={[0, -0.0558, 0.0862]} scale={[1, 0.17, 1]}>
        <circleGeometry args={[0.0182, 24]} />
        <meshStandardMaterial color="#3c1618" roughness={0.9} />
      </mesh>
      <mesh
        ref={upperLip}
        material={lipMaterial}
        position={[0, -0.049, 0.0865]}
        rotation={[-0.1, 0, 0]}
        scale={[0.0198, 0.0052, 0.0066]}
      >
        <sphereGeometry args={[1, 24, 14]} />
      </mesh>
      <mesh position={[0, -0.0558, 0.0868]} scale={[0.0192, 0.0014, 0.0022]}>
        <sphereGeometry args={[1, 20, 12]} />
        <meshStandardMaterial color="#5f2f2c" roughness={0.7} />
      </mesh>
      <mesh
        ref={lowerLip}
        material={lipMaterial}
        position={[0, -0.063, 0.0845]}
        rotation={[0.16, 0, 0]}
        scale={[0.0174, 0.006, 0.0072]}
      >
        <sphereGeometry args={[1, 24, 14]} />
      </mesh>

      {/* Teeth — upper and lower arc, visible when the mouth opens */}
      <mesh position={[0, -0.0505, 0.0885]} rotation={[0.05, 0, 0]}>
        <torusGeometry args={[0.015, 0.0026, 6, 24, Math.PI]} />
        <meshStandardMaterial color="#f1ece2" roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.061, 0.0875]} rotation={[-0.05, 0, 0]}>
        <torusGeometry args={[0.014, 0.0024, 6, 24, Math.PI]} />
        <meshStandardMaterial color="#e8e2d6" roughness={0.38} />
      </mesh>
      {/* Tongue */}
      <mesh position={[0, -0.0585, 0.084]} scale={[0.012, 0.004, 0.009]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#b86a6a" roughness={0.6} />
      </mesh>

      {/* Philtrum shadow keeps the mouth from floating */}
      <mesh position={[0, -0.03, 0.0905]} scale={[0.012, 0.008, 0.004]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color={SKIN_DEEP} roughness={1} transparent opacity={0.18} />
      </mesh>
    </group>
  );
}
