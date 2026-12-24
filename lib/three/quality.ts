'use client';

import { useSyncExternalStore } from 'react';

/**
 * Adaptive rendering quality.
 *
 * The scene is authored once. Each tier only scales cost: DPR cap, shadow
 * map size, contact shadow resolution, MSAA samples, hair strands, geometry
 * density and which post-processing passes run.
 */
export type QualityTier = 'ultra' | 'high' | 'medium' | 'low';

export interface QualityProfile {
  tier: QualityTier;
  label: string;
  /** Cap for devicePixelRatio. */
  dprMax: number;
  shadowMapSize: number;
  contactShadowResolution: number;
  envResolution: number;
  /** MSAA samples for the post-processing render target. 0 = off. */
  msaa: number;
  hairStrands: number;
  /** Width/height segments for the head sphere. */
  headSegments: [number, number];
  leafCount: number;
  plantSway: boolean;
  postprocess: boolean;
  depthOfField: boolean;
  bloomStrength: number;
  grain: number;
  vignette: number;
  anisotropy: number;
}

export const QUALITY_ORDER: QualityTier[] = ['low', 'medium', 'high', 'ultra'];

export const QUALITY_PROFILES: Record<QualityTier, QualityProfile> = {
  ultra: {
    tier: 'ultra',
    label: 'Ultra',
    dprMax: 2,
    shadowMapSize: 2048,
    contactShadowResolution: 1024,
    envResolution: 256,
    msaa: 4,
    hairStrands: 900,
    headSegments: [128, 96],
    leafCount: 26,
    plantSway: true,
    postprocess: true,
    depthOfField: true,
    bloomStrength: 0.16,
    grain: 0.014,
    vignette: 0.32,
    anisotropy: 8,
  },
  high: {
    tier: 'high',
    label: 'High',
    dprMax: 1.75,
    shadowMapSize: 1536,
    contactShadowResolution: 512,
    envResolution: 128,
    msaa: 4,
    hairStrands: 700,
    headSegments: [112, 84],
    leafCount: 22,
    plantSway: true,
    postprocess: true,
    depthOfField: true,
    bloomStrength: 0.13,
    grain: 0.012,
    vignette: 0.3,
    anisotropy: 4,
  },
  medium: {
    tier: 'medium',
    label: 'Medium',
    dprMax: 1.5,
    shadowMapSize: 1024,
    contactShadowResolution: 384,
    envResolution: 128,
    msaa: 2,
    hairStrands: 480,
    headSegments: [96, 72],
    leafCount: 16,
    plantSway: true,
    postprocess: true,
    depthOfField: false,
    bloomStrength: 0.1,
    grain: 0.01,
    vignette: 0.26,
    anisotropy: 4,
  },
  low: {
    tier: 'low',
    label: 'Low',
    dprMax: 1,
    shadowMapSize: 512,
    contactShadowResolution: 256,
    envResolution: 64,
    msaa: 0,
    hairStrands: 260,
    headSegments: [72, 56],
    leafCount: 12,
    plantSway: false,
    postprocess: false,
    depthOfField: false,
    bloomStrength: 0,
    grain: 0,
    vignette: 0,
    anisotropy: 2,
  },
};

const STORAGE_KEY = 'portfolio-quality-tier';
const listeners = new Set<() => void>();
let currentTier: QualityTier | null = null;

function isTier(value: unknown): value is QualityTier {
  return typeof value === 'string' && (QUALITY_ORDER as string[]).includes(value);
}

export function detectQualityTier(): QualityTier {
  if (typeof window === 'undefined') return 'high';
  try {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const cores = nav.hardwareConcurrency ?? 4;
    const memory = nav.deviceMemory ?? 4;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const narrow = window.innerWidth < 768;

    if (narrow || coarse) {
      return memory >= 6 && cores >= 8 ? 'medium' : 'low';
    }
    if (memory >= 8 && cores >= 8) return 'ultra';
    if (memory <= 4 || cores <= 4) return 'medium';
    return 'high';
  } catch {
    return 'high';
  }
}

export function getQualityTier(): QualityTier {
  if (currentTier) return currentTier;
  if (typeof window === 'undefined') {
    currentTier = 'high';
    return currentTier;
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    currentTier = isTier(saved) ? saved : detectQualityTier();
  } catch {
    currentTier = detectQualityTier();
  }
  return currentTier;
}

export function getQualityProfile(tier: QualityTier = getQualityTier()): QualityProfile {
  return QUALITY_PROFILES[tier];
}

export function setQualityTier(tier: QualityTier): void {
  currentTier = tier;
  try {
    window.localStorage.setItem(STORAGE_KEY, tier);
  } catch {
    // Storage may be unavailable (private mode). The session value still works.
  }
  listeners.forEach((listener) => listener());
}

export function nextQualityTier(tier: QualityTier): QualityTier {
  const index = QUALITY_ORDER.indexOf(tier);
  return QUALITY_ORDER[(index + 1) % QUALITY_ORDER.length];
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Client hook. Returns the current tier, its profile and helpers. */
export function useQuality() {
  const tier = useSyncExternalStore<QualityTier>(
    subscribe,
    getQualityTier,
    () => 'high',
  );
  return {
    tier,
    profile: QUALITY_PROFILES[tier],
    setTier: setQualityTier,
    cycleTier: () => setQualityTier(nextQualityTier(tier)),
  };
}
