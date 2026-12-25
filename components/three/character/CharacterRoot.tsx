'use client';

import { Component, Suspense, useMemo, type ReactNode } from 'react';
import Character from './Character';
import CharacterModel from './CharacterModel';
import type { CharacterMotion, CharacterState } from '@/lib/character/store';

interface CharacterRootProps {
  motion: CharacterMotion;
  state: CharacterState;
  reducedMotion: boolean;
}

interface BoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

/** Keeps the scene usable when the external GLB is missing or broken. */
class ModelBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('Character model failed to load; using the procedural character.', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Character entry point for the scene.
 *
 * The procedural character is the default. A production digital human is used
 * when `NEXT_PUBLIC_CHARACTER_MODEL_URL` is set (for example
 * `/models/character.glb`). The asset contract is documented in
 * `docs/avatar/asset-pipeline.md`.
 *
 * The URL is read from the environment rather than probed, so a missing asset
 * never costs a 404 request or a console error.
 */
export default function CharacterRoot({ motion, state, reducedMotion }: CharacterRootProps) {
  const url = useMemo(() => process.env.NEXT_PUBLIC_CHARACTER_MODEL_URL ?? '', []);

  const procedural = <Character motion={motion} state={state} reducedMotion={reducedMotion} />;

  if (!url) return procedural;

  return (
    <ModelBoundary fallback={procedural}>
      <Suspense fallback={procedural}>
        <CharacterModel url={url} state={state} reducedMotion={reducedMotion} />
      </Suspense>
    </ModelBoundary>
  );
}
