'use client';

import { useAnimations, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { characterMotion } from '@/lib/character/channel';
import type { CharacterState } from '@/lib/character/store';

/**
 * External digital-human loader.
 *
 * Renders the GLB named by `NEXT_PUBLIC_CHARACTER_MODEL_URL` (or the default
 * `/models/character.glb` when that file exists) and drives its face from the
 * same animation channel the procedural character uses. The asset contract is
 * documented in `docs/avatar/asset-pipeline.md`.
 *
 * If the file is missing or fails to load, the scene keeps the procedural
 * character: an ErrorBoundary in CharacterRoot catches the load error.
 */

interface CharacterModelProps {
  url: string;
  state: CharacterState;
  reducedMotion?: boolean;
}

const MORPH_ALIASES = {
  mouth: ['jawOpen', 'mouthOpen', 'JawOpen', 'viseme_aa'],
  blinkLeft: ['eyeBlinkLeft', 'eyeBlink_L', 'BlinkLeft'],
  blinkRight: ['eyeBlinkRight', 'eyeBlink_R', 'BlinkRight'],
  brow: ['browRaise', 'browInnerUp', 'BrowRaise'],
  smile: ['mouthSmile', 'mouthSmileLeft', 'Smile'],
} as const;

type MorphKey = keyof typeof MORPH_ALIASES;

interface MorphBinding {
  mesh: THREE.Mesh;
  indices: Partial<Record<MorphKey, number>>;
}

function bindMorphTargets(root: THREE.Object3D): MorphBinding[] {
  const bindings: MorphBinding[] = [];
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    const dictionary = mesh.morphTargetDictionary;
    if (!mesh.isMesh || !dictionary) return;
    const indices: Partial<Record<MorphKey, number>> = {};
    (Object.keys(MORPH_ALIASES) as MorphKey[]).forEach((key) => {
      const alias = MORPH_ALIASES[key].find((name) => dictionary[name] !== undefined);
      if (alias) indices[key] = dictionary[alias];
    });
    if (Object.keys(indices).length > 0) bindings.push({ mesh, indices });
  });
  return bindings;
}

function setMorph(binding: MorphBinding, key: MorphKey, value: number): void {
  const index = binding.indices[key];
  if (index === undefined) return;
  const influences = binding.mesh.morphTargetInfluences;
  if (influences) influences[index] = value;
}

export default function CharacterModel({ url, state, reducedMotion = false }: CharacterModelProps) {
  const gltf = useGLTF(url);

  // Skinned meshes must be cloned with SkeletonUtils, not Object3D.clone.
  const scene = useMemo(() => cloneSkeleton(gltf.scene), [gltf.scene]);
  const { actions, names } = useAnimations(gltf.animations, scene);

  const bindings = useMemo(() => bindMorphTargets(scene), [scene]);

  /* Fit the asset to the scene: feet on the floor, centred on the desk. */
  useEffect(() => {
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene);
    const height = box.max.y - box.min.y;
    if (!Number.isFinite(height) || height <= 0) return;
    // A seated adult spans roughly 1.3 m from the floor to the crown.
    const scale = THREE.MathUtils.clamp(1.3 / height, 0.6, 1.8);
    scene.scale.setScalar(scale);
    scene.position.set(-(box.min.x + box.max.x) / 2 * scale, -box.min.y * scale, -(box.min.z + box.max.z) / 2 * scale);
  }, [scene]);

  /* Shadows, env response and texture filtering for every material. */
  useEffect(() => {
    scene.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => {
        const standard = material as THREE.MeshStandardMaterial;
        if (!standard || !('envMapIntensity' in standard)) return;
        standard.envMapIntensity = 0.85;
        standard.needsUpdate = true;
        // Skin reads better with a touch of sheen than with raw transmission.
        if (standard.name.toLowerCase().includes('skin') && 'sheen' in standard) {
          (standard as THREE.MeshPhysicalMaterial).sheen = 0.35;
        }
      });
    });
  }, [scene]);

  /* Play the idle clip if the asset ships one. */
  useEffect(() => {
    const idleName = names.find((name) => /idle/i.test(name)) ?? names[0];
    if (!idleName) return;
    const action = actions[idleName];
    if (!action) return;
    action.reset().setLoop(THREE.LoopRepeat, Infinity).play();
    return () => {
      action.stop();
    };
  }, [actions, names]);

  const face = useRef({
    blinking: false,
    nextBlink: 2.4,
    blinkValue: 0,
    blinkPhase: 'wait' as 'wait' | 'closing' | 'opening',
    smile: 0,
  });

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const time = performance.now() * 0.001;
    const anim = face.current;

    if (bindings.length === 0) return;

    // --- speech: mouth morph follows the audio envelope; gentle idle otherwise
    const talking = characterMotion.speaking;
    const mouth = talking
      ? THREE.MathUtils.clamp(characterMotion.mouth, 0, 1)
      : (Math.sin(time * 1.25) * 0.5 + 0.5) * 0.02;
    // Smile on greeting / listening, relaxed otherwise.
    const smileTarget =
      state === 'greeting' ? 0.45 : state === 'listening' ? 0.2 : state === 'thinking' ? 0.1 : 0.06;
    anim.smile = THREE.MathUtils.damp(anim.smile, smileTarget, 3, dt);

    // --- blink: randomized intervals, occasional double blink
    if (!reducedMotion) {
      anim.nextBlink -= dt;
      if (anim.blinkPhase === 'wait' && anim.nextBlink <= 0) anim.blinkPhase = 'closing';
      if (anim.blinkPhase === 'closing') {
        anim.blinkValue = Math.min(1, anim.blinkValue + dt * 11);
        if (anim.blinkValue >= 1) anim.blinkPhase = 'opening';
      } else if (anim.blinkPhase === 'opening') {
        anim.blinkValue = Math.max(0, anim.blinkValue - dt * 8);
        if (anim.blinkValue <= 0) {
          anim.blinkPhase = 'wait';
          anim.nextBlink = 2.2 + Math.random() * 3.6;
          if (Math.random() > 0.9) anim.nextBlink = 0.14;
        }
      }
    }

    const browLift = state === 'greeting' ? 0.25 : talking ? 0.12 : 0;

    bindings.forEach((binding) => {
      setMorph(binding, 'mouth', mouth);
      setMorph(binding, 'blinkLeft', anim.blinkValue);
      setMorph(binding, 'blinkRight', anim.blinkValue);
      setMorph(binding, 'brow', browLift);
      setMorph(binding, 'smile', anim.smile);
    });
  });

  return <primitive object={scene} />;
}

/** Preload only when a model URL is configured. */
export function preloadCharacterModel(url: string): void {
  useGLTF.preload(url);
}
