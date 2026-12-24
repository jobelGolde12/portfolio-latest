'use client';

import { useGLTF } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';

interface CharacterModelProps {
  url: string;
  reducedMotion?: boolean;
}

/**
 * Optional external digital-human loader.
 *
 * When a production GLB is dropped at `public/models/character.glb` (or the
 * URL given via NEXT_PUBLIC_CHARACTER_MODEL_URL), this component renders it.
 * The GLB is expected to follow the documented asset contract in
 * docs/avatar/asset-pipeline.md (identity-matched head, separate garments,
 * skinning, morph targets for speech). Until such an asset is authored, the
 * portfolio keeps the procedural character as the default.
 */
export default function CharacterModel({ url }: CharacterModelProps) {
  const gltf = useGLTF(url);

  const scene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [gltf.scene]);

  return <primitive object={scene} />;
}

// Preload is best-effort; a missing file simply keeps the procedural fallback.
try {
  if (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_CHARACTER_MODEL_URL) {
    useGLTF.preload(process.env.NEXT_PUBLIC_CHARACTER_MODEL_URL);
  }
} catch {
  /* ignore */
}
