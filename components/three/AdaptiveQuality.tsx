'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { perfStats } from '@/lib/three/perf';
import { stepDownQuality } from '@/lib/three/quality';
import type { QualityProfile } from '@/lib/three/quality';

interface AdaptiveQualityProps {
  profile: QualityProfile;
  /** When the visitor picked a tier, never change it automatically. */
  manual: boolean;
}

/**
 * Frame-rate guard.
 *
 * Waits for the scene to settle, then measures one-second windows. Three slow
 * windows in a row step the quality down once. It never steps up, so the image
 * cannot flicker between tiers. Manual choices are never overridden.
 */
export default function AdaptiveQuality({ profile, manual }: AdaptiveQualityProps) {
  const gl = useThree((state) => state.gl);
  const stats = useRef({ elapsed: 0, windowTime: 0, frames: 0, slowWindows: 0, steps: 0 });

  useEffect(() => {
    perfStats.tier = profile.tier;
  }, [profile.tier]);

  useFrame((_, delta) => {
    const state = stats.current;
    const calls = gl.info.render.calls;
    const triangles = gl.info.render.triangles;
    gl.info.reset();
    state.elapsed += delta;
    state.windowTime += delta;
    state.frames += 1;

    // Warm-up: shaders compile and textures upload in the first seconds.
    if (state.elapsed < 5) return;

    const frameMs = delta * 1000;
    perfStats.frameMs = frameMs;
    perfStats.fps = delta > 0 ? 1 / delta : 0;
    perfStats.calls = calls;
    perfStats.triangles = triangles;

    if (state.windowTime < 1) return;

    const fps = state.frames / state.windowTime;
    perfStats.fps = fps;
    state.windowTime = 0;
    state.frames = 0;

    if (manual || profile.tier === 'low' || state.steps >= 2) return;

    if (fps < 28) state.slowWindows += 1;
    else state.slowWindows = 0;

    if (state.slowWindows >= 3) {
      state.slowWindows = 0;
      state.steps += 1;
      stepDownQuality();
    }
  });

  return null;
}
