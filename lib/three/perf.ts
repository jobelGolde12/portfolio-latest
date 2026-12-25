'use client';

/**
 * Per-frame statistics shared with the optional performance overlay.
 * A plain mutable object: the render loop writes to it, the overlay reads it.
 */
export const perfStats = {
  fps: 0,
  frameMs: 0,
  calls: 0,
  triangles: 0,
  tier: '',
};

export function resetPerfStats(): void {
  perfStats.fps = 0;
  perfStats.frameMs = 0;
  perfStats.calls = 0;
  perfStats.triangles = 0;
}
