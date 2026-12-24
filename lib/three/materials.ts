import * as THREE from 'three';
import { CHAIR, LAMP_WARM, SHIRT, SUIT, SUIT_LIGHT, TIE } from '@/lib/character/palette';
import {
  getCottonTextures,
  getFloorTextures,
  getLeatherTextures,
  getSkinTextures,
  getWallTextures,
  getWoolTextures,
  getWoodTextures,
  withRepeat,
} from './textures';

/**
 * Shared PBR material factories.
 *
 * Each call returns a fresh material that shares cached procedural textures,
 * with its own texture clone where the UV repeat differs. Quality-dependent
 * anisotropy stays moderate (4) so one texture serves every tier.
 */

function applyDetail<
  T extends THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial,
>(
  material: T,
  set: { map: THREE.Texture; roughnessMap: THREE.Texture; normalMap: THREE.Texture },
  repeat: [number, number],
  normalScale = 0.5,
): T {
  material.map = withRepeat(set.map, repeat[0], repeat[1]);
  material.roughnessMap = withRepeat(set.roughnessMap, repeat[0], repeat[1]);
  material.normalMap = withRepeat(set.normalMap, repeat[0], repeat[1]);
  material.normalScale = new THREE.Vector2(normalScale, normalScale);
  return material;
}

export function createSkinMaterial(color = '#ffffff'): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.88,
    metalness: 0,
    clearcoat: 0.06,
    clearcoatRoughness: 0.65,
    sheen: 0.4,
    sheenColor: new THREE.Color('#f1c4a4'),
    sheenRoughness: 0.85,
    // Subsurface approximation: skin is not opaque. Keep values modest so
    // the face does not turn waxy or glassy under the portfolio lights.
    transmission: 0.05,
    thickness: 0.35,
    ior: 1.4,
    attenuationColor: new THREE.Color('#f2b89a'),
    attenuationDistance: 0.55,
    envMapIntensity: 0.7,
  });
  return applyDetail(material, getSkinTextures(), [2, 2], 0.4);
}

export function createLipMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: '#9c6557',
    roughness: 0.5,
    metalness: 0,
    clearcoat: 0.35,
    clearcoatRoughness: 0.4,
    sheen: 0.3,
    sheenColor: new THREE.Color('#e5a08c'),
    sheenRoughness: 0.7,
  });
}

export function createNailMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: '#d9b39c',
    roughness: 0.28,
    metalness: 0,
    clearcoat: 0.6,
    clearcoatRoughness: 0.22,
  });
}

export function createSuitMaterial(color = SUIT): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.94,
    metalness: 0,
    sheen: 0.22,
    sheenColor: new THREE.Color('#6e7c96'),
    sheenRoughness: 0.92,
    clearcoat: 0.04,
    clearcoatRoughness: 0.6,
    envMapIntensity: 0.45,
  });
  return applyDetail(material, getWoolTextures(), [7, 7], 0.62);
}

export function createSuitLightMaterial(): THREE.MeshPhysicalMaterial {
  const material = createSuitMaterial(SUIT_LIGHT);
  return material;
}

export function createShirtMaterial(): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: SHIRT,
    roughness: 0.9,
    metalness: 0,
    sheen: 0.18,
    sheenColor: new THREE.Color('#ffffff'),
    sheenRoughness: 0.95,
    clearcoat: 0.03,
    clearcoatRoughness: 0.7,
    envMapIntensity: 0.4,
  });
  return applyDetail(material, getCottonTextures(), [8, 8], 0.5);
}

export function createTieMaterial(): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: TIE,
    roughness: 0.48,
    metalness: 0,
    sheen: 0.55,
    sheenColor: new THREE.Color('#4d5f85'),
    sheenRoughness: 0.45,
    clearcoat: 0.12,
    clearcoatRoughness: 0.35,
    envMapIntensity: 0.6,
  });
  return applyDetail(material, getCottonTextures(), [10, 10], 0.35);
}

export function createLeatherMaterial(color = CHAIR): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.95,
    metalness: 0,
    clearcoat: 0.07,
    clearcoatRoughness: 0.55,
    envMapIntensity: 0.55,
  });
  return applyDetail(material, getLeatherTextures(), [2, 2], 0.32);
}

export function createWoodMaterial(
  color = '#ffffff',
  repeat: [number, number] = [1, 1],
  clearcoat = 0.18,
): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.82,
    metalness: 0,
    clearcoat,
    clearcoatRoughness: 0.38,
    envMapIntensity: 0.75,
  });
  return applyDetail(material, getWoodTextures(), repeat, 0.55);
}

export function createFloorMaterial(): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.92,
    metalness: 0,
    clearcoat: 0.1,
    clearcoatRoughness: 0.5,
    envMapIntensity: 0.55,
  });
  return applyDetail(material, getFloorTextures(), [4, 4], 0.7);
}

export function createWallMaterial(): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 1,
    metalness: 0,
    envMapIntensity: 0.35,
  });
  return applyDetail(material, getWallTextures(), [3, 2], 0.5);
}

export function createAluminiumMaterial(color = '#9aa2ab'): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.34,
    metalness: 0.92,
    clearcoat: 0.2,
    clearcoatRoughness: 0.3,
    envMapIntensity: 1.2,
  });
}

export function createDarkSteelMaterial(color = '#1d1e21'): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.48,
    metalness: 0.62,
    envMapIntensity: 0.9,
  });
}

export function createPlasticMaterial(
  color: string,
  roughness = 0.5,
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0,
    clearcoat: 0.25,
    clearcoatRoughness: 0.4,
  });
}

export function createGlassMaterial(opacity = 0.12): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: '#cfe0f5',
    roughness: 0.06,
    metalness: 0,
    transparent: true,
    opacity,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.4,
    depthWrite: false,
  });
}

export function createLampShadeMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: '#2a2621',
    roughness: 0.7,
    metalness: 0.1,
    emissive: new THREE.Color(LAMP_WARM),
    emissiveIntensity: 0.22,
  });
}
