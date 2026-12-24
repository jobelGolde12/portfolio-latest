'use client';

import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { CHAIR, FLOOR, SCREEN, WALL, WOOD } from '@/lib/character/palette';

/** Procedural wood grain — no texture downloads, no extra requests. */
function makeWoodTexture(base: string, streak: string): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 0.18;
    for (let i = 0; i < 420; i += 1) {
      const y = Math.random() * size;
      const length = 60 + Math.random() * 460;
      const x = Math.random() * size - length / 4;
      ctx.strokeStyle = streak;
      ctx.lineWidth = 0.6 + Math.random() * 2.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + length * 0.3, y + Math.random() * 6 - 3, x + length * 0.6, y + Math.random() * 6 - 3, x + length, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.anisotropy = 4;
  return texture;
}

export default function Office() {
  const deskTexture = useMemo(() => makeWoodTexture(WOOD, '#241a12'), []);
  const floorTexture = useMemo(() => makeWoodTexture(FLOOR, '#1d1a16'), []);
  const screenMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const screenLight = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    // Subtle screen activity — the only moving thing in the room.
    const flicker = 0.86 + Math.sin(time * 2.3) * 0.04 + Math.sin(time * 7.7) * 0.02;
    if (screenMaterial.current) screenMaterial.current.emissiveIntensity = flicker;
    if (screenLight.current) screenLight.current.intensity = 0.32 * flicker;
  });

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={floorTexture} color="#6b6259" roughness={0.86} metalness={0.02} />
      </mesh>

      {/* Rug under the desk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0.55]} receiveShadow>
        <planeGeometry args={[3.1, 2.4]} />
        <meshStandardMaterial color="#242220" roughness={1} />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, 1.6, -1.75]} receiveShadow>
        <planeGeometry args={[8, 4]} />
        <meshStandardMaterial color={WALL} roughness={0.94} />
      </mesh>

      {/* Vertical slats on the back wall */}
      {Array.from({ length: 13 }, (_, index) => {
        const x = -1.75 + index * 0.29;
        return (
          <mesh key={`slat-${index}`} position={[x, 1.35, -1.72]} castShadow receiveShadow>
            <boxGeometry args={[0.032, 2.5, 0.04]} />
            <meshStandardMaterial color="#2a2622" roughness={0.86} />
          </mesh>
        );
      })}

      {/* Side wall with a soft window panel */}
      <mesh position={[-2.6, 1.7, 0.2]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[6, 4]} />
        <meshStandardMaterial color="#262320" roughness={0.96} />
      </mesh>
      <mesh position={[-2.56, 1.5, 0.3]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.15, 1.9]} />
        <meshStandardMaterial
          color="#7d8ea4"
          emissive="#5f7189"
          emissiveIntensity={0.35}
          roughness={0.95}
        />
      </mesh>
      {Array.from({ length: 7 }, (_, index) => (
        <mesh key={`blind-${index}`} position={[-2.53, 0.68 + index * 0.27, 0.3]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.18, 0.06]} />
          <meshStandardMaterial color="#2b2824" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[-2.55, 1.5, 0.3]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.22, 1.96]} />
        <meshBasicMaterial color="#1c1a17" wireframe transparent opacity={0.0} />
      </mesh>

      {/* Framed print */}
      <group position={[1.55, 1.58, -1.66]}>
        <mesh>
          <boxGeometry args={[0.5, 0.64, 0.03]} />
          <meshStandardMaterial color="#121110" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.43, 0.57]} />
          <meshStandardMaterial color="#3a3b3d" roughness={0.95} />
        </mesh>
        <mesh position={[-0.08, 0.08, 0.02]}>
          <circleGeometry args={[0.13, 32]} />
          <meshStandardMaterial color="#5c5148" roughness={1} />
        </mesh>
      </group>

      {/* Desk */}
      <group position={[0, 0, 0.82]}>
        <RoundedBox args={[1.86, 0.045, 0.78]} radius={0.012} smoothness={4} position={[0, 0.735, 0]} castShadow receiveShadow>
          <meshStandardMaterial map={deskTexture} color="#a08e7a" roughness={0.52} metalness={0.03} />
        </RoundedBox>
        {([-1, 1] as const).map((side) => (
          <group key={`deskleg-${side}`} position={[side * 0.8, 0.36, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.045, 0.72, 0.62]} />
              <meshStandardMaterial color="#2b2b2d" roughness={0.5} metalness={0.4} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Laptop */}
      <group position={[0.14, 0.758, 0.47]} rotation={[0, -0.52, 0]}>
        <RoundedBox args={[0.35, 0.017, 0.245]} radius={0.008} smoothness={3} castShadow>
          <meshStandardMaterial color="#3a3d42" roughness={0.35} metalness={0.6} />
        </RoundedBox>
        {/* Keys */}
        <mesh position={[0, 0.0105, -0.015]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.3, 0.15]} />
          <meshStandardMaterial color="#1a1b1e" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.0108, -0.085]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.11, 0.065]} />
          <meshStandardMaterial color="#2d3035" roughness={0.4} metalness={0.3} />
        </mesh>
        {/* Lid and screen */}
        <group position={[0, 0, 0.118]} rotation={[-0.68, 0, 0]}>
          <RoundedBox args={[0.35, 0.225, 0.009]} radius={0.006} smoothness={3} position={[0, 0.112, 0]} castShadow>
            <meshStandardMaterial color="#3a3d42" roughness={0.35} metalness={0.6} />
          </RoundedBox>
          <mesh position={[0, 0.112, -0.006]}>
            <planeGeometry args={[0.315, 0.19]} />
            <meshStandardMaterial
              ref={screenMaterial}
              color="#0b1018"
              emissive={SCREEN}
              emissiveIntensity={0.9}
              roughness={0.4}
              toneMapped={false}
            />
          </mesh>
          {/* Screen content bars */}
          {[0.06, 0.02, -0.02, -0.06].map((y, index) => (
            <mesh key={`bar-${y}`} position={[-0.1 + index * 0.012, 0.112 + y, -0.007]}>
              <planeGeometry args={[0.1 + index * 0.03, 0.008]} />
              <meshBasicMaterial color="#dfe9ff" transparent opacity={0.45} toneMapped={false} />
            </mesh>
          ))}
        </group>
        <pointLight ref={screenLight} position={[0, 0.14, -0.02]} intensity={0.32} distance={1.3} color={SCREEN} />
      </group>

      {/* Notebook and pen */}
      <group position={[-0.42, 0.758, 0.55]} rotation={[0, 0.22, 0]}>
        <RoundedBox args={[0.24, 0.012, 0.18]} radius={0.004} smoothness={2} castShadow>
          <meshStandardMaterial color="#d9d2c4" roughness={0.85} />
        </RoundedBox>
        <mesh position={[0, 0.007, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.21, 0.15]} />
          <meshStandardMaterial color="#efe9dd" roughness={0.9} />
        </mesh>
        <mesh position={[0.02, 0.012, 0.04]} rotation={[0, 0.5, Math.PI / 2]}>
          <cylinderGeometry args={[0.005, 0.005, 0.15, 8]} />
          <meshStandardMaterial color="#16181c" roughness={0.3} metalness={0.4} />
        </mesh>
      </group>

      {/* Mug */}
      <group position={[-0.72, 0.758, 0.38]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.042, 0.036, 0.1, 20]} />
          <meshStandardMaterial color="#e7e2d8" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.036, 20]} />
          <meshStandardMaterial color="#251a12" roughness={0.3} />
        </mesh>
        <mesh position={[0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.024, 0.008, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#e7e2d8" roughness={0.55} />
        </mesh>
      </group>

      {/* Plant */}
      <group position={[-1.55, 0, -0.75]}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.12, 0.32, 18]} />
          <meshStandardMaterial color="#3c352e" roughness={0.85} />
        </mesh>
        {[
          [0, 0.52, 0, 0.24],
          [0.13, 0.44, 0.06, 0.17],
          [-0.12, 0.46, -0.04, 0.18],
          [0.02, 0.68, -0.02, 0.15],
        ].map(([x, y, z, scale], index) => (
          <mesh key={`leaf-${index}`} position={[x, y, z]} scale={[scale, scale * 0.85, scale]}>
            <sphereGeometry args={[1, 14, 12]} />
            <meshStandardMaterial color="#31402f" roughness={0.95} />
          </mesh>
        ))}
      </group>

      {/* Office chair */}
      <group position={[0, 0, 0.02]}>
        {Array.from({ length: 5 }, (_, index) => {
          const angle = (index / 5) * Math.PI * 2;
          return (
            <group key={`wheel-${index}`} rotation={[0, angle, 0]}>
              <mesh position={[0, 0.07, 0.19]} castShadow>
                <boxGeometry args={[0.05, 0.03, 0.3]} />
                <meshStandardMaterial color="#242528" roughness={0.6} metalness={0.2} />
              </mesh>
              <mesh position={[0, 0.035, 0.32]}>
                <sphereGeometry args={[0.032, 12, 10]} />
                <meshStandardMaterial color="#141517" roughness={0.8} />
              </mesh>
            </group>
          );
        })}
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.045, 0.05, 0.08, 16]} />
          <meshStandardMaterial color="#2a2b2f" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.026, 0.026, 0.32, 16]} />
          <meshStandardMaterial color="#303236" roughness={0.35} metalness={0.6} />
        </mesh>
        <RoundedBox args={[0.5, 0.075, 0.48]} radius={0.03} smoothness={4} position={[0, 0.45, 0.01]} castShadow receiveShadow>
          <meshStandardMaterial color={CHAIR} roughness={0.88} />
        </RoundedBox>
        <group position={[0, 0.62, -0.235]} rotation={[-0.1, 0, 0]}>
          <RoundedBox args={[0.46, 0.55, 0.07]} radius={0.035} smoothness={4} castShadow>
            <meshStandardMaterial color="#191a1e" roughness={0.9} />
          </RoundedBox>
        </group>
        {([-1, 1] as const).map((side) => (
          <group key={`arm-${side}`} position={[side * 0.3, 0, 0]}>
            <mesh position={[0, 0.3, 0.04]} castShadow>
              <boxGeometry args={[0.03, 0.3, 0.04]} />
              <meshStandardMaterial color="#232428" roughness={0.5} metalness={0.3} />
            </mesh>
            <RoundedBox args={[0.07, 0.04, 0.26]} radius={0.015} smoothness={3} position={[0, 0.46, 0.02]} castShadow>
              <meshStandardMaterial color="#1c1d21" roughness={0.8} />
            </RoundedBox>
          </group>
        ))}
      </group>
    </group>
  );
}
