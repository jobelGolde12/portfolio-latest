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
        color: '#cbc0b1',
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
  const hairMaterial = useMemo(() => {
    const material = new THREE.MeshPhysicalMaterial({
      color: HAIR,
      roughness: 0.78,
      metalness: 0.04,
      sheen: 0.85,
      sheenColor: new THREE.Color('#7a7168'),
      sheenRoughness: 0.42,
      clearcoat: 0.12,
      clearcoatRoughness: 0.38,
      envMapIntensity: 0.8,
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
  const upperLip = useRef<THREE.Group>(null);
  const lowerLip = useRef<THREE.Mesh>(null);
  const mouthCavity = useRef<THREE.Mesh>(null);
  const noseBridge = useRef<THREE.Mesh>(null);
  const teethRef = useRef<THREE.Group>(null);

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

    const lidAngle = 0.06 + state.value * 0.84;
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
        <group key={`ear-${side}`} position={[side * 0.087, 0.001, -0.012]} rotation={[0, side * 0.5, side * 0.08]}>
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
              {/* Iris — a curved cap on the eyeball, not a flat pasted disc */}
              <mesh material={irisMaterial} rotation={[Math.PI / 2, 0, 0]}>
                <sphereGeometry args={[0.0196, 28, 16, 0, Math.PI * 2, 0, 0.66]} />
              </mesh>
              {/* Pupil */}
              <mesh material={pupilMaterial} position={[0, 0, 0.0197]}>
                <circleGeometry args={[0.0048, 24]} />
              </mesh>
              {/* Small catchlight, offset toward the key light */}
              <mesh material={catchlightMaterial} position={[0.0034, 0.004, 0.0205]}>
                <circleGeometry args={[0.0008, 12]} />
              </mesh>
              {/* Wet cornea shell — catches environment reflections */}
              <mesh material={corneaMaterial}>
                <sphereGeometry args={[0.0203, 32, 24]} />
              </mesh>
            </group>
            {/* Upper eyelid shell with lash line along its front edge */}
            <group ref={lidRef} rotation={[0.14, 0, 0]}>
              <mesh material={skinMaterial}>
                <sphereGeometry args={[0.0207, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.38]} />
              </mesh>
              <mesh material={lashMaterial} position={[0, 0.0052, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.0205, 0.0006, 6, 24, Math.PI]} />
              </mesh>
            </group>
            {/* Lower lid ridge */}
            <mesh material={skinMaterial} position={[0, -0.0092, 0.0115]} scale={[0.0178, 0.0038, 0.0075]}>
              <sphereGeometry args={[1, 16, 12]} />
            </mesh>
            {/* Upper-lid crease — a soft shadow line, not a highlight */}
            <mesh position={[0, 0.0124, 0.0126]} scale={[0.0178, 0.0014, 0.003]}>
              <sphereGeometry args={[1, 16, 12]} />
              <meshStandardMaterial color="#5d3b28" roughness={1} transparent opacity={0.35} />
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
            position={[side * 0.032, 0, 0.0875]}
            rotation={[0.12, side * -0.26, Math.PI / 2 - side * 0.06]}
            scale={[1, 1, 0.62]}
          >
            <capsuleGeometry args={[0.0034, 0.028, 4, 12]} />
          </mesh>
          <mesh
            material={browMaterial}
            position={[side * 0.049, -0.0026, 0.0832]}
            rotation={[0.12, side * -0.4, Math.PI / 2 - side * 0.34]}
            scale={[1, 1, 0.55]}
          >
            <capsuleGeometry args={[0.0026, 0.013, 4, 10]} />
          </mesh>
        </group>
      ))}

      {/* Glasses — thin matte acetate rims, matching the reference portrait.
          Kept low-contrast so they frame the eyes instead of drawing white rings. */}
      <group position={[0, 0.0155, 0.0955]}>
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

      {/* Nose — bridge, tip, and two alae so the profile actually projects */}
      <mesh ref={noseBridge} material={skinMaterial} position={[0, 0.014, 0.0945]} rotation={[-0.3, 0, 0]} castShadow>
        <capsuleGeometry args={[0.0082, 0.034, 6, 18]} />
      </mesh>
      <mesh material={skinMaterial} position={[0, -0.0075, 0.1005]} scale={[1.05, 0.9, 1.05]} castShadow>
        <sphereGeometry args={[0.0112, 24, 18]} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`nostril-${side}`}
          material={skinMaterial}
          position={[side * 0.0112, -0.0118, 0.094]} 
          scale={[1, 0.82, 1]}
          castShadow
        >
          <sphereGeometry args={[0.0074, 18, 14]} />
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
      {/* Upper lip — two halves angled to give a soft cupid's bow */}
      <group ref={upperLip} position={[0, -0.0488, 0.0872]}>
        {([-1, 1] as const).map((side) => (
          <mesh
            key={`upper-lip-${side}`}
            material={lipMaterial}
            position={[side * 0.0088, 0, 0]}
            rotation={[0, 0, side * 0.16]}
            scale={[0.0102, 0.0046, 0.0062]}
          >
            <sphereGeometry args={[1, 20, 12]} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, -0.0556, 0.0878]} scale={[0.0186, 0.0012, 0.002]}> 
        <sphereGeometry args={[1, 20, 12]} />
        <meshStandardMaterial color="#5a2c29" roughness={0.75} />
      </mesh>
      <mesh
        ref={lowerLip}
        material={lipMaterial}
        position={[0, -0.0625, 0.0862]}
        rotation={[0.16, 0, 0]}
        scale={[0.0168, 0.006, 0.0072]}
      >
        <sphereGeometry args={[1, 24, 14]} />
      </mesh>

      {/* Teeth — recessed inside the mouth and only shown while it opens */}
      <group ref={teethRef} visible={false}>
        <mesh position={[0, -0.0505, 0.0822]} rotation={[0.05, 0, 0]} material={teethMaterial}>
          <torusGeometry args={[0.0138, 0.002, 6, 24, Math.PI]} />
        </mesh>
        <mesh position={[0, -0.0605, 0.0812]} rotation={[-0.05, 0, 0]} material={teethMaterial}>
          <torusGeometry args={[0.0128, 0.0018, 6, 24, Math.PI]} />
        </mesh>
        {/* Tongue */}
        <mesh position={[0, -0.0585, 0.0785]} scale={[0.011, 0.0035, 0.008]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial color="#9a5c58" roughness={0.6} />
        </mesh>
      </group>

      {/* Philtrum shadow keeps the mouth from floating */}
      <mesh position={[0, -0.03, 0.0905]} scale={[0.012, 0.008, 0.004]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color={SKIN_DEEP} roughness={1} transparent opacity={0.18} />
      </mesh>
    </group>
  );
}
