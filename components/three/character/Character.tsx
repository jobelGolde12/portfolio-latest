'use client';

import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { characterMotion } from '@/lib/character/channel';
import type { CharacterMotion, CharacterState } from '@/lib/character/store';
import {
  createLeatherMaterial,
  createShirtMaterial,
  createSkinMaterial,
  createSuitLightMaterial,
  createSuitMaterial,
  createTieMaterial,
} from '@/lib/three/materials';
import Head from './Head';
import Hand from './Hand';

/* ── proportions (metres, seated) ────────────────────────────────────────── */
const HIP_Y = 0.54;
const SPINE_Y = 0.06;
const CHEST_Y = 0.22;
const NECK_Y = 0.2;
const SHOULDER = { x: 0.17, y: 0.16 };
const UPPER_ARM = 0.3;
const FOREARM = 0.27;
const DOWN = new THREE.Vector3(0, -1, 0);

interface Pose {
  /** wrist target for the +x arm (world space, metres) */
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

/* Desk top sits at y ≈ 0.758, front edge at z ≈ 0.26, laptop keyboard around
   z ≈ 0.45–0.6. Wrists rest on the desk; typing reaches the keys. */
const POSES: Record<string, Pose> = {
  idle: {
    wristR: [0.245, 0.777, 0.42],
    wristL: [-0.245, 0.777, 0.42],
    fingers: [0, -0.55, 0.82],
    palm: [0, 1, 0.08],
    spineX: -0.015,
    chestX: 0.035,
    chestZ: 0,
    neckX: 0.01,
    headYaw: 0,
    headPitch: 0.01,
    headRoll: 0,
  },
  typing: {
    wristR: [0.098, 0.79, 0.508],
    wristL: [-0.098, 0.79, 0.508],
    fingers: [0, -0.45, 0.89],
    palm: [0, 1, 0.12],
    spineX: 0.012,
    chestX: 0.075,
    chestZ: 0,
    neckX: 0.02,
    headYaw: 0.04,
    headPitch: -0.27,
    headRoll: -0.025,
  },
  talking: {
    wristR: [0.235, 0.778, 0.41],
    wristL: [-0.235, 0.778, 0.41],
    fingers: [0, -0.7, 0.6],
    palm: [0.1, 1, 0.15],
    spineX: -0.01,
    chestX: 0.015,
    chestZ: 0,
    neckX: 0.02,
    headYaw: 0.03,
    headPitch: 0.02,
    headRoll: 0,
  },
  greeting: {
    wristR: [0.24, 0.779, 0.415],
    wristL: [-0.24, 0.779, 0.415],
    fingers: [0, -0.78, 0.5],
    palm: [0.08, 1, 0.15],
    spineX: -0.02,
    chestX: -0.01,
    chestZ: 0,
    neckX: 0.015,
    headYaw: 0.02,
    headPitch: 0.035,
    headRoll: 0.02,
  },
  thinking: {
    wristR: [0.24, 0.777, 0.41],
    wristL: [-0.24, 0.777, 0.41],
    fingers: [0, -0.72, 0.62],
    palm: [0.06, 1, 0.12],
    spineX: -0.01,
    chestX: 0.02,
    chestZ: 0,
    neckX: 0.03,
    headYaw: 0.12,
    headPitch: -0.06,
    headRoll: 0.05,
  },
  listening: {
    wristR: [0.24, 0.777, 0.42],
    wristL: [-0.24, 0.777, 0.42],
    fingers: [0, -0.57, 0.8],
    palm: [0, 1, 0.08],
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

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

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

  const wristL = useRef(new THREE.Vector3(-0.255, 0.79, 0.37));
  const wristR = useRef(new THREE.Vector3(0.255, 0.79, 0.37));

  // Idle "glance at the laptop and type a little" cycle.
  const glance = useRef({ next: 8, remaining: 0, duration: 3 });

  const suitMaterial = useMemo(() => createSuitMaterial(), []);
  const suitLightMaterial = useMemo(() => createSuitLightMaterial(), []);
  const shirtMaterial = useMemo(() => createShirtMaterial(), []);
  const tieMaterial = useMemo(() => createTieMaterial(), []);
  const skinMaterial = useMemo(() => createSkinMaterial(), []);
  const shoeMaterial = useMemo(() => createLeatherMaterial('#0f1012'), []);
  const buttonMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#141a26', roughness: 0.35, metalness: 0.25 }),
    [],
  );
  const metalTrimMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2b3445', roughness: 0.3, metalness: 0.75 }),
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

    // Narrow V opening from the collar down to the tie knot.
    const shirtShape = new THREE.Shape();
    shirtShape.moveTo(-0.041, 0.203);
    shirtShape.lineTo(0.041, 0.203);
    shirtShape.lineTo(0.026, 0.155);
    shirtShape.lineTo(0.012, 0.126);
    shirtShape.lineTo(0, 0.12);
    shirtShape.lineTo(-0.012, 0.126);
    shirtShape.lineTo(-0.026, 0.155);
    shirtShape.closePath();

    const tieShape = new THREE.Shape();
    tieShape.moveTo(-0.015, 0.158);
    tieShape.lineTo(0.015, 0.158);
    tieShape.lineTo(0.03, -0.022);
    tieShape.lineTo(0, -0.054);
    tieShape.lineTo(-0.03, -0.022);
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

    // --- idle glance state machine --------------------------------------
    const g = glance.current;
    if (!reducedMotion && state === 'idle') {
      if (g.remaining > 0) {
        g.remaining = Math.max(0, g.remaining - dt);
      } else {
        g.next -= dt;
        if (g.next <= 0) {
          g.remaining = g.duration;
          g.next = 11 + Math.random() * 12;
        }
      }
    } else if (state !== 'idle') {
      g.remaining = Math.max(0, g.remaining - dt * 2);
    }
    const glanceProgress = g.remaining > 0 ? 1 - g.remaining / g.duration : 0;
    const glanceEnvelope =
      g.remaining > 0
        ? smoothstep(0, 0.22, glanceProgress) * (1 - smoothstep(0.78, 1, glanceProgress))
        : 0;
    characterMotion.glance = glanceEnvelope;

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
      torsoRef.current.scale.set(1, Math.sqrt(s), s);
    }

    // --- head and gaze ---------------------------------------------------
    const gazeX = THREE.MathUtils.clamp(motion.gazeX, -1, 1);
    const gazeY = THREE.MathUtils.clamp(motion.gazeY, -1, 1);
    const lookIdle = state === 'idle' || state === 'listening' || state === 'typing' ? 1 : 0;
    const laptopFocus = Math.min(1, motion.lookLaptop + glanceEnvelope * 0.9);
    const viewerWeight = 1 - laptopFocus;

    const targetYaw =
      pose.headYaw +
      (lookIdle ? gazeX * 0.16 : 0) * viewerWeight +
      glanceEnvelope * 0.05 +
      Math.sin(time * 0.31) * 0.025 * motionScale * viewerWeight;
    const targetPitch =
      pose.headPitch +
      (lookIdle ? gazeY * 0.1 : 0) * viewerWeight +
      glanceEnvelope * -0.25 +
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
    const activity = Math.min(1, motion.typing + glanceEnvelope * 0.65);
    const typingLift = activity * Math.sin(time * 7.3) * 0.003;

    const wristTargetL = new THREE.Vector3(
      pose.wristL[0],
      pose.wristL[1] + wobble + typingLift,
      pose.wristL[2] + activity * 0.015,
    );
    const wristTargetR = new THREE.Vector3(
      pose.wristR[0],
      pose.wristR[1] + wobble - typingLift,
      pose.wristR[2] + activity * 0.015,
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

              {/* Shoulder line — trapezius mass between the neck and the arm sockets */}
              <mesh material={suitMaterial} position={[0, 0.156, -0.006]} scale={[0.152, 0.046, 0.1]} castShadow>
                <sphereGeometry args={[1, 32, 20]} />
              </mesh>
              {/* Deltoid caps, so the sleeves start from a shoulder instead of a barrel */}
              {([-1, 1] as const).map((side) => (
                <mesh
                  key={`deltoid-${side}`}
                  material={suitMaterial}
                  position={[side * 0.15, 0.14, -0.004]}
                  scale={[0.062, 0.058, 0.062]}
                  castShadow
                >
                  <sphereGeometry args={[1, 24, 16]} />
                </mesh>
              ))}

              {/* Shirt opening */}
              <mesh geometry={geometry.shirt} material={shirtMaterial} position={[0, 0, 0.116]} />

              {/* Tie with knot and metal clip */}
              <RoundedBox
                args={[0.044, 0.05, 0.004]}
                radius={0.0015}
                smoothness={2}
                position={[0, 0.145, 0.1285]}
                material={tieMaterial}
              />
              <mesh geometry={geometry.tie} material={tieMaterial} position={[0, 0, 0.124]} />
              <RoundedBox
                args={[0.038, 0.032, 0.018]}
                radius={0.006}
                smoothness={3}
                position={[0, 0.178, 0.124]}
                rotation={[0.12, 0, 0]}
                material={tieMaterial}
              />
              <mesh position={[0, 0.095, 0.1305]}>
                <boxGeometry args={[0.032, 0.006, 0.003]} />
                <meshStandardMaterial color="#a8b0bb" roughness={0.22} metalness={0.85} />
              </mesh>

              {/* Lapels — the opening is what makes it read as a suit */}
              {([-1, 1] as const).map((side) => (
                <group key={`lapel-${side}`}>
                  <RoundedBox
                    args={[0.05, 0.185, 0.012]}
                    radius={0.004}
                    smoothness={2}
                    material={suitLightMaterial}
                    position={[side * 0.05, 0.115, 0.116]}
                    rotation={[0, side * -0.16, side * 0.34]}
                    castShadow
                  />
                  {/* Stitched lapel edge */}
                  <RoundedBox
                    args={[0.006, 0.18, 0.014]}
                    radius={0.002}
                    smoothness={1}
                    material={suitMaterial}
                    position={[side * 0.074, 0.115, 0.1175]}
                    rotation={[0, side * -0.16, side * 0.34]}
                  />
                  {/* Front placket seam */}
                  <RoundedBox
                    args={[0.008, 0.19, 0.007]}
                    radius={0.002}
                    smoothness={1}
                    material={suitLightMaterial}
                    position={[side * 0.043, 0.04, 0.121]}
                    rotation={[0, 0, side * 0.04]}
                  />
                </group>
              ))}

              {/* Shirt collar band */}
              {/* Collar band sits high, close to the jaw, as in the reference photo. */}
              <mesh material={shirtMaterial} position={[0, 0.212, 0.012]} rotation={[0.06, 0, 0]}>
                <cylinderGeometry args={[0.042, 0.05, 0.072, 28, 1, true]} />
              </mesh>
              {/* Shirt collar points (left/right) */}
              {([-1, 1] as const).map((side) => (
                <mesh
                  key={`collar-point-${side}`}
                  material={shirtMaterial}
                  position={[side * 0.028, 0.207, 0.062]}
                  rotation={[0.55, side * 0.35, side * 0.15]}
                >
                  <boxGeometry args={[0.034, 0.003, 0.055]} />
                </mesh>
              ))}

              {/* Jacket collar behind the neck */}
              <mesh material={suitLightMaterial} position={[0, 0.196, -0.008]} rotation={[0.1, 0, 0]}>
                <cylinderGeometry args={[0.06, 0.066, 0.05, 24, 1, true]} />
              </mesh>

              {/* Jacket buttons with metal rims */}
              {[0.035, -0.028].map((y) => (
                <group key={`button-${y}`}>
                  <mesh position={[0.046, y, 0.126]} rotation={[Math.PI / 2, 0, 0]} material={buttonMaterial}>
                    <cylinderGeometry args={[0.009, 0.009, 0.006, 16]} />
                  </mesh>
                  <mesh position={[0.046, y, 0.131]} material={metalTrimMaterial}>
                    <torusGeometry args={[0.0074, 0.0013, 6, 20]} />
                  </mesh>
                </group>
              ))}

              {/* Breast pocket welt and pocket square */}
              <mesh material={suitLightMaterial} position={[-0.09, 0.05, 0.114]} rotation={[0, 0.35, 0.2]}>
                <boxGeometry args={[0.066, 0.01, 0.008]} />
              </mesh>
              <mesh material={shirtMaterial} position={[-0.088, 0.063, 0.117]} rotation={[0, 0.35, 0.2]}>
                <boxGeometry args={[0.03, 0.014, 0.006]} />
              </mesh>
              <mesh material={shirtMaterial} position={[-0.083, 0.07, 0.119]} rotation={[0.1, 0.42, 0.5]}>
                <boxGeometry args={[0.018, 0.012, 0.005]} />
              </mesh>
            </group>

            {/* Neck */}
            <group position={[0, NECK_Y, 0]}>
              <mesh material={skinMaterial} position={[0, 0.022, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.04, 0.055, 0.15, 24]} />
              </mesh>
              {/* Sternocleidomastoid muscles on each side of the neck */}
              {([-1, 1] as const).map((side) => (
                <mesh
                  key={`scm-${side}`}
                  material={skinMaterial}
                  position={[side * 0.031, 0.016, 0.012]}
                  rotation={[0.15, side * 0.35, side * 0.55]}
                  castShadow
                  receiveShadow
                >
                  <capsuleGeometry args={[0.007, 0.11, 4, 10]} />
                </mesh>
              ))}
              <group ref={neckRef}>
                <group ref={headRef} position={[0, 0.156, 0.008]}>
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
                      <capsuleGeometry args={[0.039, UPPER_ARM - 0.08, 6, 18]} />
                    </mesh>
                    {/* Subtle sleeve crease near the elbow */}
                    <mesh
                      material={suitMaterial}
                      position={[0, -UPPER_ARM + 0.06, 0]}
                      rotation={[Math.PI / 2 + 0.12, 0, 0]}
                      scale={[1, 0.9, 1]}
                    >
                                              <torusGeometry args={[0.037, 0.0045, 6, 18]} />
                    </mesh>
                    <group ref={fore} position={[0, -UPPER_ARM, 0]}>
                      <mesh material={suitMaterial} position={[0, -FOREARM / 2, 0]} castShadow>
                        <capsuleGeometry args={[0.036, FOREARM - 0.1, 6, 16]} />
                      </mesh>
                      {/* Sleeve fold at the inner elbow */}
                      <mesh
                        material={suitMaterial}
                        position={[0, -0.035, 0]}
                        rotation={[Math.PI / 2 - 0.1, 0, 0]}
                        scale={[1, 0.92, 1]}
                      >
                        <torusGeometry args={[0.035, 0.004, 6, 18]} />
                      </mesh>
                      {/* Jacket cuff */}
                      <mesh
                        material={suitLightMaterial}
                        position={[0, -FOREARM + 0.068, 0]}
                        rotation={[Math.PI / 2, 0, 0]}
                      >
                        <torusGeometry args={[0.0325, 0.0065, 8, 20]} />
                      </mesh>
                      {/* White shirt cuff */}
                      <mesh material={shirtMaterial} position={[0, -FOREARM + 0.036, 0]}>
                        <cylinderGeometry args={[0.031, 0.0295, 0.02, 20]} />
                      </mesh>
                      <group ref={hand} position={[0, -FOREARM + 0.02, 0]}>
                        <Hand motion={motion} side={side} reducedMotion={reducedMotion} />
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
                {/* Trouser knee fold */}
                <mesh material={suitLightMaterial} position={[0, -0.06, 0.045]} rotation={[0.6, 0, 0]}>
                  <torusGeometry args={[0.062, 0.004, 6, 24, Math.PI]} />
                </mesh>
                {/* Trouser hem */}
                <mesh material={suitMaterial} position={[0, -0.4, 0]} castShadow>
                  <cylinderGeometry args={[0.052, 0.058, 0.06, 18]} />
                </mesh>
                <RoundedBox
                  args={[0.094, 0.058, 0.245]}
                  radius={0.02}
                  smoothness={4}
                  position={[0, -0.465, 0.055]}
                  castShadow
                  material={shoeMaterial}
                />
                {/* Sole */}
                <RoundedBox
                  args={[0.09, 0.014, 0.25]}
                  radius={0.006}
                  smoothness={2}
                  position={[0, -0.496, 0.055]}
                  material={shoeMaterial}
                />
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
  const temp = new THREE.Vector3();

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
    pole.sub(temp.copy(dir).multiplyScalar(pole.dot(dir))).normalize();

    along.copy(dir).multiplyScalar(Math.cos(shoulderAngle) * UPPER_ARM);
    elbow.copy(shoulder).add(along).addScaledVector(pole, Math.sin(shoulderAngle) * UPPER_ARM);

    upperDir.subVectors(elbow, shoulder).normalize();
    outUpper.setFromUnitVectors(DOWN, upperDir);

    foreDir.subVectors(target, elbow).normalize().applyQuaternion(outUpper.clone().invert());
    outFore.setFromUnitVectors(DOWN, foreDir);
  };
})();
