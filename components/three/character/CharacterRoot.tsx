'use client';

import { Suspense, useMemo } from 'react';
import Character from './Character';
import CharacterModel from './CharacterModel';
import type { CharacterMotion, CharacterState } from '@/lib/character/store';

interface CharacterRootProps {
  motion: CharacterMotion;
  state: CharacterState;
  reducedMotion: boolean;
}

/**
 * Character entry point for the scene.
 *
 * By default the portfolio keeps its procedural character so that animation,
 * IK and interactions keep working. Setting NEXT_PUBLIC_CHARACTER_MODEL_URL
 * (or placing a file at public/models/character.glb and pointing the env var
 * at it) swaps in an externally authored digital human that follows the asset
 * contract in docs/avatar/asset-pipeline.md.
 */
export default function CharacterRoot({ motion, state, reducedMotion }: CharacterRootProps) {
  const modelUrl = useMemo(
    () => process.env.NEXT_PUBLIC_CHARACTER_MODEL_URL || '',
    [],
  );

  if (!modelUrl) {
    return <Character motion={motion} state={state} reducedMotion={reducedMotion} />;
  }

  return (
    <Suspense fallback={<Character motion={motion} state={state} reducedMotion={reducedMotion} />}>
      <CharacterModel url={modelUrl} reducedMotion={reducedMotion} />
    </Suspense>
  );
}
