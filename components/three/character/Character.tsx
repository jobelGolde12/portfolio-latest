'use client';

import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { SHIRT, SKIN, SUIT, SUIT_LIGHT, TIE } from '@/lib/character/palette';
import type { CharacterMotion, CharacterState } from '@/lib/character/store';
import Head from './Head';
import Hand from './Hand';

/* ── proportions (metres, seated) ────────────────────────────────────────── */
const HIP_Y = 0.54;
const SPINE_Y = 0.06;
const CHEST_Y = 0.22;
const NECK_Y = 0.2;
const SHOULDER = { x: 0.16, y: 0.17 };
const UPPER_ARM = 0.3;
const FOREARM = 0.27;
const DOWN = new THREE.Vector3(0, -1, 0);

interface Pose {
  /** wrist target for the +x arm */
  wristR: [number, number, number];
  /** wrist target for the -x arm */
  wristL: [number, number, number];
  /** finger direction (world) */
  fingers: [number, number, number];
  /** back-of-hand normal (world) */
  palm: [number, number, number];
  spineX: number;
  chestX: number;
  chestZ: number;
  neckX: number;
  headYaw: number;
  headPitch: number;
  headRoll: number;
}

const POSES: Record<string, Pose> = {
  idle: {
    wristR: [0.225, 0.785, 0.27],
    wristL: [-0.225, 0.785, 0.27],
    fingers: [0, -0.7, 0.72],
    palm: [0, 1, 0.1],
    spineX: -0.015,
    chestX: 0.035,
    chestZ: 0,
    neckX: 0.01,
    headYaw: 0,
    headPitch: 0.01,
    headRoll: 0,
  },
  typing: {
    wristR: [0.085, 0.8, 0.41],
    wristL: [-0.085, 0.8, 0.41],
    fingers: [0, -0.5, 0.92],
    palm: [0, 1, 0.12],
    spineX: 0.01,
    chestX: 0.075,
    chestZ: 0,
    neckX: 0.02,
    headYaw: 0.1,
    headPitch: -0.3,
    headRoll: -0.03,
  },
  talking: {
    wristR: [0.2, 0.8, 0.235],
    wristL: [-0.2, 0.8, 0.235],
    fingers: [0, -0.85, 0.4],
    palm: [0.12, 1, 0.2],
    spineX: -0.01,
    chestX: 0.01,
    chestZ: 0,
    neckX: 0.02,
    headYaw: 0.03,
    headPitch: 0.02,
    headRoll: 0,
  },
  greeting: {
    wristR: [0.21, 0.82, 0.24],
    wristL: [-0.21, 0.82, 0.24],
    fingers: [0, -0.9, 0.3],
    palm: [0.1, 1, 0.2],
    spineX: -0.02,
    chestX: -0.01,
    chestZ: 0,
    neckX: 0.015,
    headYaw: 0.02,
    headPitch: 0.04,
    headRoll: 0.02,
  },
  thinking: {
    wristR: [0.205, 0.795, 0.26],
    wristL: [-0.205, 0.795, 0.26],
    fingers: [0, -0.8, 0.55],
    palm: [0.08, 1, 0.15],
    spineX: -0.01,
    chestX: 0.02,
    chestZ: 0,
    neckX: 0.03,
    headYaw: 0.12,
    headPitch: -0.06,
    headRoll: 0.05,
  },
  listening: {
    wristR: [0.22, 0.79, 0.27],
    wristL: [-0.22, 0.79, 0.27],
    fingers: [0, -0.72, 0.65],
    palm: [0, 1, 0.1],
    spineX: -0.01,
    chestX: 0.03,
    chestZ: 0,
    neckX: 0.015,
    headYaw: 0.02,
    headPitch: 0.01,
    headRoll: 0.01,
  },
};

const DEFAULT_POSE = POSES.idle;

interface CharacterProps {
  motion: CharacterMotion;
  state: CharacterState;
  reducedMotion: boolean;
}

const damp = THREE.MathUtils.damp;

export default function Character({ motion, state, reducedMotion }: CharacterProps) {
  const chestRef = useRef<THREE.Group>(null);
  const neckRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const spineRef = useRef<THREE.Group>(null);

  const upperArmL = useRef<THREE.Group>(null);
  const upperArmR = useRef<THREE.Group>(null);
  const forearmL = useRef<THREE.Group>(null);
  const forearmR = useRef<THREE.Group>(null);
  const handL = useRef<THREE.Group>(null);
  const handR = useRef<THREE.Group>(null);

  const wristL = useRef(new THREE.Vector3(-0.225, 0.785, 0.27));
  const wristR = useRef(new THREE.Vector3(0.225, 0.785, 0.27));

  const suitMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: SUIT,
        roughness: 0.86,
        metalness: 0,
        sheen: 0.4,
        sheenColor: new THREE.Color('#5f6f8f'),
        sheenRoughness: 0.9,
      }),
    [],
  );
  const suitLightMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: SUIT_LIGHT, roughness: 0.8, metalness: 0 }),
    [],
  );
  const shirtMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: SHIRT, roughness: 0.72, metalness: 0 }),
    [],
  );
  const tieMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: TIE, roughness: 0.55, metalness: 0.05 }),
    [],
  );
  const skinMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({ color: SKIN, roughness: 0.64, clearcoat: 0.05 }),
    [],
  );

  const geometry = useMemo(() => {
    const profile = (points: [number, number][]) =>
      new THREE.LatheGeometry(
        points.map(([radius, y]) => new THREE.Vector2(radius, y)),
        64,
      );

    const lowerJacket = profile([
      [0.136, -0.1],
      [0.156, -0.03],
      [0.163, 0.04],
      [0.158, 0.1],
      [0.14, 0.13],
    ]);
    const upperJacket = profile([
      [0.15, -0.075],
      [0.166, 0.0],
      [0.181, 0.07],
      [0.19, 0.13],
      [0.188, 0.17],
      [0.16, 0.2],
      [0.1, 0.215],
    ]);

    const shirtShape = new THREE.Shape();
    shirtShape.moveTo(-0.058, 0.205);
    shirtShape.lineTo(0.058, 0.205);
    shirtShape.lineTo(0.052, 0.05);
    shirtShape.lineTo(0, -0.02);
    shirtShape.lineTo(-0.052, 0.05);
    shirtShape.closePath();

    const tieShape = new THREE.Shape();
    tieShape.moveTo(-0.019, 0.155);
    tieShape.lineTo(0.019, 0.155);
    tieShape.lineTo(0.031, -0.03);
    tieShape.lineTo(0, -0.062);
    tieShape.lineTo(-0.031, -0.03);
    tieShape.closePath();

    return {
      lowerJacket,
      upperJacket,
      shirt: new THREE.ShapeGeometry(shirtShape),
      tie: new THREE.ShapeGeometry(tieShape),
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const time = performance.now() * 0.001;
    const pose = POSES[state] ?? DEFAULT_POSE;
    const motionScale = reducedMotion ? 0.25 : 1;

    // --- breathing and posture -----------------------------------------
    const breath = Math.sin(time * 1.15) * 0.5 + 0.5;
    const breathSlow = Math.sin(time * 0.42);

    if (spineRef.current) {
      spineRef.current.rotation.x = damp(spineRef.current.rotation.x, pose.spineX, 4, dt);
      spineRef.current.rotation.z = damp(
        spineRef.current.rotation.z,
        Math.sin(time * 0.37) * 0.006 * motionScale,
        3,
        dt,
      );
    }

    if (chestRef.current) {
      chestRef.current.rotation.x = damp(
        chestRef.current.rotation.x,
        pose.chestX + breath * 0.008 * motionScale,
        4,
        dt,
      );
      chestRef.current.rotation.z = damp(chestRef.current.rotation.z, pose.chestZ, 4, dt);
    }

    if (torsoRef.current) {
      const s = 1 + breath * 0.006 * motionScale;
      torsoRef.current.scale.set(1, 1, s);
    }

    // --- head and gaze ---------------------------------------------------
    const gazeX = THREE.MathUtils.clamp(motion.gazeX, -1, 1);
    const gazeY = THREE.MathUtils.clamp(motion.gazeY, -1, 1);
    const lookIdle = state === 'idle' || state === 'listening' || state === 'typing' ? 1 : 0;

    const targetYaw =
      pose.headYaw +
      (lookIdle ? gazeX * 0.16 : 0) * (1 - motion.lookLaptop) +
      Math.sin(time * 0.31) * 0.025 * motionScale * (1 - motion.lookLaptop);
    const targetPitch =
      pose.headPitch +
      (lookIdle ? gazeY * 0.1 : 0) * (1 - motion.lookLaptop) +
      breathSlow * 0.008 * motionScale;
    const targetRoll = pose.headRoll + Math.sin(time * 0.23) * 0.012 * motionScale;

    if (neckRef.current) {
      neckRef.current.rotation.x = damp(neckRef.current.rotation.x, pose.neckX, 5, dt);
      neckRef.current.rotation.y = damp(neckRef.current.rotation.y, targetYaw * 0.35, 5, dt);
    }
    if (headRef.current) {
      headRef.current.rotation.y = damp(headRef.current.rotation.y, targetYaw * 0.65, 5, dt);
      headRef.current.rotation.x = damp(headRef.current.rotation.x, targetPitch, 5, dt);
      headRef.current.rotation.z = damp(headRef.current.rotation.z, targetRoll, 4, dt);
    }

    // --- arms: interpolate wrist targets, then solve two-bone IK ---------
    const wobble = reducedMotion ? 0 : Math.sin(time * 0.9) * 0.004;
    const typingLift = motion.typing * Math.sin(time * 7.3) * 0.003;

    const wristTargetL = new THREE.Vector3(
      pose.wristL[0],
      pose.wristL[1] + wobble + typingLift,
      pose.wristL[2],
    );
    const wristTargetR = new THREE.Vector3(
      pose.wristR[0],
      pose.wristR[1] + wobble - typingLift,
      pose.wristR[2],
    );

    wristL.current.lerp(wristTargetL, 1 - Math.exp(-5 * dt));
    wristR.current.lerp(wristTargetR, 1 - Math.exp(-5 * dt));

    const solve = (
      side: 1 | -1,
      target: THREE.Vector3,
      upper: THREE.Group | null,
      fore: THREE.Group | null,
      hand: THREE.Group | null,
    ) => {
      if (!chestRef.current || !upper || !fore || !hand) return;

      const localTarget = chestRef.current.worldToLocal(target.clone());
      const shoulderLocal = new THREE.Vector3(side * SHOULDER.x, SHOULDER.y, 0);

      const upperQuat = new THREE.Quaternion();
      const foreQuat = new THREE.Quaternion();
      solveTwoBone(shoulderLocal, localTarget, upperQuat, foreQuat, side);

      upper.quaternion.slerp(upperQuat, 1 - Math.exp(-10 * dt));
      fore.quaternion.slerp(foreQuat, 1 - Math.exp(-10 * dt));

      // Hand orientation is set directly: palm down, fingers forward.
      const fingers = new THREE.Vector3(...pose.fingers).normalize();
      const palm = new THREE.Vector3(...pose.palm).normalize();
      const yAxis = fingers.clone().negate().normalize();
      const zAxis = palm.clone().sub(yAxis.clone().multiplyScalar(palm.dot(yAxis))).normalize();
      const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
      const basis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
      const worldQuat = new THREE.Quaternion().setFromRotationMatrix(basis);

      const parentQuat = new THREE.Quaternion();
      fore.getWorldQuaternion(parentQuat);
      const localQuat = parentQuat.invert().multiply(worldQuat);

      hand.quaternion.slerp(localQuat, 1 - Math.exp(-8 * dt));
    };

    solve(-1, wristL.current, upperArmL.current, forearmL.current, handL.current);
    solve(1, wristR.current, upperArmR.current, forearmR.current, handR.current);
  });

  return (
    <group>
      {/* ── hips ──────────────────────────────────────────────────────── */}
      <group position={[0, HIP_Y, 0]}>
        <mesh material={suitMaterial} position={[0, -0.03, 0]} scale={[0.152, 0.1, 0.115]} castShadow>
          <sphereGeometry args={[1, 28, 20]} />
        </mesh>

        <group ref={spineRef} position={[0, SPINE_Y, 0]}>
          <mesh
            geometry={geometry.lowerJacket}
            material={suitMaterial}
            scale={[1, 1, 0.68]}
            castShadow
            receiveShadow
          />

          {/* ── chest ─────────────────────────────────────────────────── */}
          <group ref={chestRef} position={[0, CHEST_Y, 0]}>
            <group ref={torsoRef}>
              <mesh
                geometry={geometry.upperJacket}
                material={suitMaterial}
                scale={[1, 1, 0.66]}
                castShadow
                receiveShadow
              />

              {/* Shoulder line — a suit jacket is squared, not sloped */}
              <mesh material={suitMaterial} position={[0, 0.162, -0.004]} scale={[0.172, 0.052, 0.105]} castShadow>
                <sphereGeometry args={[1, 32, 20]} />
              </mesh>

              {/* Shirt opening */}
              <mesh geometry={geometry.shirt} material={shirtMaterial} position={[0, 0, 0.116]} />

              {/* Tie */}
              <mesh geometry={geometry.tie} material={tieMaterial} position={[0, 0, 0.124]} />
              <mesh material={tieMaterial} position={[0, 0.168, 0.126]} rotation={[0.12, 0, 0]}>
                <boxGeometry args={[0.052, 0.044, 0.026]} />
              </mesh>

              {/* Lapels — the opening is what makes it read as a suit */}
              {([-1, 1] as const).map((side) => (
                <mesh
                  key={`lapel-${side}`}
                  material={suitLightMaterial}
                  position={[side * 0.064, 0.11, 0.117]}
                  rotation={[0, side * -0.42, side * 0.44]}
                  castShadow
                >
                  <boxGeometry args={[0.062, 0.2, 0.014]} />
                </mesh>
              ))}

              {/* Shirt collar band */}
              <mesh material={shirtMaterial} position={[0, 0.2, 0.012]} rotation={[0.06, 0, 0]}>
                <cylinderGeometry args={[0.052, 0.056, 0.05, 24, 1, true]} />
              </mesh>

              {/* Jacket collar behind the neck */}
              <mesh material={suitLightMaterial} position={[0, 0.198, -0.008]} rotation={[0.1, 0, 0]}>
                <cylinderGeometry args={[0.064, 0.07, 0.058, 24, 1, true]} />
              </mesh>

              {/* Buttons */}
              {[0.035, -0.028].map((y) => (
                <mesh key={`button-${y}`} position={[0.046, y, 0.126]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.009, 0.009, 0.006, 14]} />
                  <meshStandardMaterial color="#0d1220" roughness={0.4} metalness={0.2} />
                </mesh>
              ))}

              {/* Pocket square */}
              <mesh material={shirtMaterial} position={[-0.088, 0.058, 0.112]} rotation={[0, 0.35, 0.2]}>
                <boxGeometry args={[0.03, 0.012, 0.006]} />
              </mesh>
            </group>

            {/* Neck */}
            <group position={[0, NECK_Y, 0]}>
              <mesh material={skinMaterial} position={[0, 0.022, 0]} castShadow>
                <cylinderGeometry args={[0.052, 0.064, 0.14, 24]} />
              </mesh>
              <group ref={neckRef}>
                <group ref={headRef} position={[0, 0.148, 0.006]}>
                  <Head motion={motion} reducedMotion={reducedMotion} />
                </group>
              </group>
            </group>

            {/* ── arms ────────────────────────────────────────────────── */}
            {([-1, 1] as const).map((side) => {
              const upper = side === -1 ? upperArmL : upperArmR;
              const fore = side === -1 ? forearmL : forearmR;
              const hand = side === -1 ? handL : handR;
              return (
                <group key={`arm-${side}`} position={[side * SHOULDER.x, SHOULDER.y, 0]}>
                  <group ref={upper}>
                    <mesh material={suitMaterial} position={[0, -UPPER_ARM / 2, 0]} castShadow>
                      <capsuleGeometry args={[0.044, UPPER_ARM - 0.09, 6, 18]} />
                    </mesh>
                    <group ref={fore} position={[0, -UPPER_ARM, 0]}>
                      <mesh material={suitMaterial} position={[0, -FOREARM / 2, 0]} castShadow>
                        <capsuleGeometry args={[0.042, FOREARM - 0.11, 6, 16]} />
                      </mesh>
                      {/* White shirt cuff */}
                      <mesh position={[0, -FOREARM + 0.038, 0]}>
                        <cylinderGeometry args={[0.035, 0.033, 0.022, 20]} />
                        <meshStandardMaterial color="#e6dfd2" roughness={0.8} />
                      </mesh>
                      <group ref={hand} position={[0, -FOREARM + 0.02, 0]}>
                        <Hand motion={motion} side={side} />
                      </group>
                    </group>
                  </group>
                </group>
              );
            })}
          </group>
        </group>

        {/* ── legs ────────────────────────────────────────────────────── */}
        {([-1, 1] as const).map((side) => (
          <group key={`leg-${side}`} position={[side * 0.098, -0.02, 0.025]}>
            <group rotation={[-1.44, 0, side * 0.05]}>
              <mesh material={suitMaterial} position={[0, -0.19, 0]} castShadow>
                <capsuleGeometry args={[0.077, 0.28, 6, 18]} />
              </mesh>
              <group position={[0, -0.42, 0]} rotation={[1.44, 0, 0]}>
                <mesh material={suitMaterial} position={[0, -0.2, 0]} castShadow>
                  <capsuleGeometry args={[0.058, 0.31, 6, 16]} />
                </mesh>
                <mesh material={suitMaterial} position={[0, -0.4, 0]} castShadow>
                  <cylinderGeometry args={[0.052, 0.056, 0.06, 18]} />
                </mesh>
                <RoundedBox
                  args={[0.094, 0.058, 0.245]}
                  radius={0.02}
                  smoothness={4}
                  position={[0, -0.465, 0.055]}
                  castShadow
                >
                  <meshStandardMaterial color="#101012" roughness={0.36} metalness={0.15} />
                </RoundedBox>
              </group>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

/* ── two-bone IK ─────────────────────────────────────────────────────────── */

const solveTwoBone = (() => {
  const dir = new THREE.Vector3();
  const pole = new THREE.Vector3();
  const along = new THREE.Vector3();
  const elbow = new THREE.Vector3();
  const upperDir = new THREE.Vector3();
  const foreDir = new THREE.Vector3();

  return (
    shoulder: THREE.Vector3,
    target: THREE.Vector3,
    outUpper: THREE.Quaternion,
    outFore: THREE.Quaternion,
    side: 1 | -1,
  ) => {
    dir.subVectors(target, shoulder);
    const distance = THREE.MathUtils.clamp(
      dir.length(),
      Math.abs(UPPER_ARM - FOREARM) + 0.04,
      (UPPER_ARM + FOREARM) * 0.995,
    );
    dir.normalize();

    const cosShoulder =
      (UPPER_ARM * UPPER_ARM + distance * distance - FOREARM * FOREARM) /
      (2 * UPPER_ARM * distance);
    const shoulderAngle = Math.acos(THREE.MathUtils.clamp(cosShoulder, -1, 1));

    // Elbows hang down and slightly outwards.
    pole.set(side * 0.26, -1, 0.22).normalize();
    pole.sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();

    along.copy(dir).multiplyScalar(Math.cos(shoulderAngle) * UPPER_ARM);
    elbow.copy(shoulder).add(along).addScaledVector(pole, Math.sin(shoulderAngle) * UPPER_ARM);

    upperDir.subVectors(elbow, shoulder).normalize();
    outUpper.setFromUnitVectors(DOWN, upperDir);

    foreDir.subVectors(target, elbow).normalize().applyQuaternion(outUpper.clone().invert());
    outFore.setFromUnitVectors(DOWN, foreDir);
  };
})();
