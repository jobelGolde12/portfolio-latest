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

interface HeadProps {
  motion: CharacterMotion;
  reducedMotion: boolean;
}

const damp = THREE.MathUtils.damp;

export default function Head({ motion, reducedMotion }: HeadProps) {
  const headGeometry = useMemo(() => createHeadGeometry(), []);
  const hairGeometry = useMemo(() => createHairGeometry(), []);
  const strands = useMemo(() => createHairStrands(420), []);

  const skinMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: SKIN,
        roughness: 0.62,
        metalness: 0,
        clearcoat: 0.06,
        clearcoatRoughness: 0.7,
        sheen: 0.25,
        sheenColor: new THREE.Color('#f1c4a4'),
        sheenRoughness: 0.85,
      }),
    [],
  );

  const lipMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#a06655',
        roughness: 0.55,
        metalness: 0,
      }),
    [],
  );

  const eyeLeft = useRef<THREE.Group>(null);
  const eyeRight = useRef<THREE.Group>(null);
  const lidLeft = useRef<THREE.Group>(null);
  const lidRight = useRef<THREE.Group>(null);
  const browLeft = useRef<THREE.Mesh>(null);
  const browRight = useRef<THREE.Mesh>(null);
  const upperLip = useRef<THREE.Mesh>(null);
  const lowerLip = useRef<THREE.Mesh>(null);
  const mouthCavity = useRef<THREE.Mesh>(null);
  const noseBridge = useRef<THREE.Mesh>(null);

  const blink = useRef({ value: 0, next: 1.6, phase: 'wait' as 'wait' | 'closing' | 'opening', double: false });
  const smoothMouth = useRef(0);
  const smoothGaze = useRef({ x: 0, y: 0 });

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
  }, [strands]);

  useEffect(() => {
    const mesh = strandsRef.current;
    return () => {
      mesh?.geometry.dispose();
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // --- blinking -------------------------------------------------------
    const state = blink.current;
    state.next -= dt;
    if (state.phase === 'wait' && state.next <= 0) {
      state.phase = 'closing';
      state.double = Math.random() < 0.18;
    }
    if (state.phase === 'closing') {
      state.value = Math.min(1, state.value + dt * 9);
      if (state.value >= 1) state.phase = 'opening';
    } else if (state.phase === 'opening') {
      state.value = Math.max(0, state.value - dt * 6.5);
      if (state.value <= 0) {
        state.phase = 'wait';
        state.next = state.double ? 0.12 : 2.4 + Math.random() * 4.2;
        if (state.double) state.double = false;
      }
    }

    const lidAngle = -0.2 + state.value * 1.35;
    if (lidLeft.current) lidLeft.current.rotation.x = lidAngle;
    if (lidRight.current) lidRight.current.rotation.x = lidAngle;

    // --- mouth ----------------------------------------------------------
    const targetMouth = motion.speaking ? motion.mouth : 0;
    smoothMouth.current = damp(smoothMouth.current, targetMouth, 22, dt);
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

    // --- gaze -----------------------------------------------------------
    const gazeX = THREE.MathUtils.clamp(motion.gazeX, -1, 1);
    const gazeY = THREE.MathUtils.clamp(motion.gazeY, -1, 1);
    smoothGaze.current.x = damp(smoothGaze.current.x, gazeX, 5, dt);
    smoothGaze.current.y = damp(smoothGaze.current.y, gazeY, 5, dt);

    const eyeYaw = smoothGaze.current.x * 0.2 + (motion.lookLaptop ? -0.16 : 0);
    const eyePitch = smoothGaze.current.y * 0.12 + motion.lookLaptop * 0.18;

    if (eyeLeft.current) {
      eyeLeft.current.rotation.y = damp(eyeLeft.current.rotation.y, eyeYaw, 8, dt);
      eyeLeft.current.rotation.x = damp(eyeLeft.current.rotation.x, eyePitch, 8, dt);
    }
    if (eyeRight.current) {
      eyeRight.current.rotation.y = damp(eyeRight.current.rotation.y, eyeYaw, 8, dt);
      eyeRight.current.rotation.x = damp(eyeRight.current.rotation.x, eyePitch, 8, dt);
    }

    // --- brows ----------------------------------------------------------
    const lift = motion.speaking ? 0.0022 * Math.sin(performance.now() * 0.0016) : motion.greeting * 0.002;
    if (browLeft.current) {
      browLeft.current.position.y = damp(browLeft.current.position.y, 0.04 + lift, 6, dt);
    }
    if (browRight.current) {
      browRight.current.position.y = damp(browRight.current.position.y, 0.04 + lift, 6, dt);
    }

    if (noseBridge.current && !reducedMotion) {
      noseBridge.current.scale.y = 1 + Math.sin(performance.now() * 0.0011) * 0.002;
    }
  });

  return (
    <group>
      {/* Skull and face — no self-shadowing, so the brow never blackens the eyes */}
      <mesh geometry={headGeometry} material={skinMaterial} castShadow />

      {/* Hair shell */}
      <mesh geometry={hairGeometry} castShadow>
        <meshStandardMaterial color={HAIR} roughness={0.52} metalness={0.05} />
      </mesh>
      <instancedMesh ref={strandsRef} args={[undefined, undefined, strands.length]} castShadow>
        <coneGeometry args={[1, 1, 5, 1]} />
        <meshStandardMaterial color={HAIR} roughness={0.48} metalness={0.06} />
      </instancedMesh>

      {/* Ears */}
      {[-1, 1].map((side) => (
        <mesh
          key={`ear-${side}`}
          material={skinMaterial}
          position={[side * 0.079, 0.004, -0.012]}
          rotation={[0, side * 0.4, 0]}
          scale={[0.011, 0.026, 0.017]}
          castShadow
        >
          <sphereGeometry args={[1, 20, 16]} />
        </mesh>
      ))}

      {/* Neck filler so the jaw does not look detached */}
      <mesh material={skinMaterial} position={[0, -0.1, -0.008]} scale={[0.048, 0.045, 0.048]}>
        <sphereGeometry args={[1, 20, 16]} />
      </mesh>

      {/* Eyes */}
      {([-1, 1] as const).map((side) => {
        const eyeRef = side === -1 ? eyeLeft : eyeRight;
        const lidRef = side === -1 ? lidLeft : lidRight;
        return (
          <group key={`eye-${side}`} position={[side * 0.0335, 0.0155, 0.0755]}>
            <group ref={eyeRef}>
              <mesh>
                <sphereGeometry args={[0.019, 32, 24]} />
                <meshStandardMaterial color="#b3a89c" roughness={0.45} metalness={0} />
              </mesh>
              <mesh position={[0, 0, 0.0179]}>
                <circleGeometry args={[0.0112, 28]} />
                <meshStandardMaterial color="#4a2f1c" roughness={0.14} metalness={0} />
              </mesh>
              <mesh position={[0, 0, 0.0184]}>
                <circleGeometry args={[0.005, 20]} />
                <meshStandardMaterial color="#060404" roughness={0.12} />
              </mesh>
              <mesh position={[0.0024, 0.003, 0.019]}>

                <circleGeometry args={[0.0015, 12]} />
                <meshStandardMaterial color="#ffffff" roughness={0.1} />
              </mesh>
            </group>
            {/* Eyelid — a shell that rotates over the eye to blink */}
            <group ref={lidRef} rotation={[-0.2, 0, 0]}>
              <mesh material={skinMaterial}>
                <sphereGeometry args={[0.0196, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
              </mesh>
            </group>
            {/* Lower lid ridge and upper-lid crease */}
            <mesh material={skinMaterial} position={[0, -0.0165, 0.005]} scale={[0.019, 0.0045, 0.009]}>
              <sphereGeometry args={[1, 16, 12]} />
            </mesh>
            <mesh position={[0, 0.0135, 0.0125]} scale={[0.0185, 0.0022, 0.004]}> 
              <sphereGeometry args={[1, 16, 12]} />
              <meshStandardMaterial color="#7d5236" roughness={1} transparent opacity={0.7} />
            </mesh>
          </group>
        );
      })}

      {/* Brows */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`brow-${side}`}
          ref={side === -1 ? browLeft : browRight}
          position={[side * 0.0335, 0.0355, 0.087]}
          rotation={[0.12, side * 0.5, -1.13]}
        >
          <torusGeometry args={[0.0174, 0.005, 8, 18, Math.PI * 0.72]} />
          <meshStandardMaterial color="#17120f" roughness={0.75} />
        </mesh>
      ))}

      {/* Nose */}
      <mesh ref={noseBridge} material={skinMaterial} position={[0, 0.014, 0.1]} rotation={[-0.25, 0, 0]} castShadow>
        <capsuleGeometry args={[0.0098, 0.04, 6, 18]} />
      </mesh>
      <mesh material={skinMaterial} position={[0, -0.011, 0.104]} scale={[1, 0.92, 1.05]} castShadow>
        <sphereGeometry args={[0.0142, 24, 18]} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`nostril-${side}`}
          material={skinMaterial}
          position={[side * 0.0136, -0.016, 0.099]}
          scale={[1, 0.85, 1]}
        >
          <sphereGeometry args={[0.0086, 18, 14]} />
        </mesh>
      ))}
      {([-1, 1] as const).map((side) => (
        <mesh key={`nostril-dark-${side}`} position={[side * 0.0075, -0.0205, 0.102]} rotation={[0.3, 0, 0]}>
          <sphereGeometry args={[0.0032, 12, 10]} />
          <meshStandardMaterial color="#5b3726" roughness={0.9} />
        </mesh>
      ))}

      {/* Mouth — cavity plus two lips; the jaw opens them during speech */}
      <mesh ref={mouthCavity} position={[0, -0.0558, 0.0868]} scale={[1, 0.17, 1]}>
        <circleGeometry args={[0.0195, 24]} />
        <meshStandardMaterial color="#3c1618" roughness={0.9} />
      </mesh>
      <mesh
        ref={upperLip}
        material={lipMaterial}
        position={[0, -0.049, 0.087]}
        rotation={[-0.1, 0, 0]}
        scale={[0.0212, 0.0058, 0.0072]}
      >
        <sphereGeometry args={[1, 24, 14]} />
      </mesh>
      <mesh position={[0, -0.0562, 0.0874]} scale={[0.0205, 0.0016, 0.0024]}>
        <sphereGeometry args={[1, 20, 12]} />
        <meshStandardMaterial color="#5f2f2c" roughness={0.7} />
      </mesh>
      <mesh
        ref={lowerLip}
        material={lipMaterial}
        position={[0, -0.064, 0.0848]}
        rotation={[0.16, 0, 0]}
        scale={[0.0186, 0.0068, 0.0078]}
      >
        <sphereGeometry args={[1, 24, 14]} />
      </mesh>

      {/* Philtrum shadow keeps the mouth from floating */}
      <mesh position={[0, -0.03, 0.0905]} scale={[0.012, 0.008, 0.004]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color={SKIN_DEEP} roughness={1} transparent opacity={0.18} />
      </mesh>
    </group>
  );
}
