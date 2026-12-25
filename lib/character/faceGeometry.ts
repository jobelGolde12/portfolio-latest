import * as THREE from 'three';
import { HEAD_SCALE, shapeSkull, smoothstep } from './headGeometry';

/**
 * Eyelids, nose and lips, built as surfaces that sit on the skull so they join
 * the face instead of floating on it. Eyelids and lips carry a morph target
 * for blinking and speaking.
 */

export const EYE = { x: 0.0335, y: 0.0155, z: 0.0752, radius: 0.0145 };
const MOUTH_Y = -0.044;
const MOUTH_HALF = 0.0205;

interface Skin {
  z: number;
  u: number;
  v: number;
}

const probe = new THREE.Vector3();

/** Front surface of the head at (x, y), with the head mesh UV at that spot. */
export function skinAt(x: number, y: number): Skin {
  let ux = x / 0.085;
  let uy = y / 0.112;
  let uz = 1;
  for (let i = 0; i < 40; i += 1) {
    const r = Math.hypot(ux, uy);
    if (r > 0.995) {
      ux *= 0.995 / r;
      uy *= 0.995 / r;
    }
    uz = Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy));
    shapeSkull(probe.set(ux, uy, uz));
    probe.multiply(HEAD_SCALE);
    probe.x += probe.y * 0.0016;
    ux += ((x - probe.x) / 0.09) * 0.7;
    uy += ((y - probe.y) / 0.112) * 0.7;
  }
  const u = (Math.atan2(uz, -ux) / (Math.PI * 2) + 1) % 1;
  return { z: probe.z, u, v: 1 - Math.acos(THREE.MathUtils.clamp(uy, -1, 1)) / Math.PI };
}

/**
 * Fade a patch's normals into the skin's own normals toward its border, so the
 * join does not show. `weight` is 1 where the normal should match the skin.
 */
function matchSkinNormals(
  geometry: THREE.BufferGeometry,
  weight: (index: number) => number,
): void {
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const e = 0.0012;
  const n = new THREE.Vector3();
  const skin = new THREE.Vector3();
  const targets = [geometry.attributes.normal, ...(geometry.morphAttributes.normal ?? [])];
  for (let i = 0; i < position.count; i += 1) {
    const w = weight(i);
    if (w <= 0) continue;
    const x = position.getX(i);
    const y = position.getY(i);
    skin
      .set(
        (skinAt(x - e, y).z - skinAt(x + e, y).z) / (2 * e),
        (skinAt(x, y - e).z - skinAt(x, y + e).z) / (2 * e),
        1,
      )
      .normalize();
    targets.forEach((attribute) => {
      const normal = attribute as THREE.BufferAttribute;
      n.fromBufferAttribute(normal, i).lerp(skin, w).normalize();
      normal.setXYZ(i, n.x, n.y, n.z);
    });
  }
}

type Sample = (i: number, j: number) => { x: number; y: number; z: number; u?: number; v?: number };

/** A (cols x rows) quad grid facing +z, optionally with one morphed pose. */
function grid(cols: number, rows: number, base: Sample, morph?: Sample): THREE.BufferGeometry {
  const build = (sample: Sample) => {
    const position: number[] = [];
    const uv: number[] = [];
    for (let j = 0; j <= rows; j += 1) {
      for (let i = 0; i <= cols; i += 1) {
        const p = sample(i / cols, j / rows);
        position.push(p.x, p.y, p.z);
        uv.push(p.u ?? i / cols, p.v ?? j / rows);
      }
    }
    return { position, uv };
  };

  const rest = build(base);
  const index: number[] = [];
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < cols; i += 1) {
      const a = j * (cols + 1) + i;
      const b = a + cols + 1;
      index.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(rest.position, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(rest.uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();

  // Wind every patch toward the viewer, whichever way it was parameterised.
  const normal = geometry.attributes.normal as THREE.BufferAttribute;
  let facing = 0;
  for (let i = 0; i < normal.count; i += 1) facing += normal.getZ(i);
  if (facing < 0) {
    for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
    geometry.setIndex(index);
    geometry.computeVertexNormals();
  }

  if (morph) {
    const posed = build(morph);
    const temp = new THREE.BufferGeometry();
    temp.setAttribute('position', new THREE.Float32BufferAttribute(posed.position, 3));
    temp.setIndex(index);
    temp.computeVertexNormals();
    geometry.morphAttributes.position = [temp.getAttribute('position') as THREE.BufferAttribute];
    geometry.morphAttributes.normal = [temp.getAttribute('normal') as THREE.BufferAttribute];
  }
  geometry.computeBoundingSphere();
  return geometry;
}

/* ── eyes ─────────────────────────────────────────────────────────────── */

/** Almond opening around the eye centre. `closed` brings the lids together. */
function aperture(side: number, angle: number, closed: boolean): [number, number] {
  const x = Math.cos(angle) * 0.0124;
  const s = Math.sin(angle);
  const bow = Math.pow(Math.abs(s), 1.4);
  const open = s > 0 ? 0.0056 * bow : -0.0044 * bow;
  const y = (closed ? -0.0024 * bow : open) + side * x * 0.07;
  return [x, y];
}

/** Height of a shell of `radius` around the eyeball, or -inf outside it. */
function shell(dx: number, dy: number, radius: number): number {
  const d = radius * radius - dx * dx - dy * dy;
  return d > 0 ? EYE.z + Math.sqrt(d) : -Infinity;
}

export function createEyelidGeometry(side: number): THREE.BufferGeometry {
  const cx = side * EYE.x;
  const lid = (closed: boolean): Sample => (i, t) => {
    const angle = i * Math.PI * 2;
    const [ax, ay] = aperture(side, angle, closed);
    const ox = Math.cos(angle) * 0.0245;
    const oy = Math.sin(angle) * 0.0195;
    const dx = ax + (ox - ax) * t;
    const dy = ay + (oy - ay) * t;
    const skin = skinAt(cx + dx, EYE.y + dy);
    const inner = shell(ax, ay, EYE.radius + 0.001);
    const edge = skinAt(cx + ox, EYE.y + oy).z;
    let z = inner + (edge - inner) * smoothstep(0, 1, t);
    z = Math.max(z, shell(dx, dy, EYE.radius + 0.001), skin.z + 0.00025 * (1 - t));
    // The fold of the upper lid.
    if (dy > 0) z -= 0.0011 * Math.exp(-Math.pow((t - 0.36) / 0.07, 2)) * Math.max(0, Math.sin(angle));
    return { x: cx + dx, y: EYE.y + dy, z, u: skin.u, v: skin.v };
  };
  const geometry = grid(56, 12, lid(false), lid(true));
  matchSkinNormals(geometry, (i) => smoothstep(0.45, 1, Math.floor(i / 57) / 12));
  return geometry;
}

/** Dark line of lashes along the upper lid. */
export function createLashGeometry(side: number): THREE.BufferGeometry {
  const lash = (closed: boolean): Sample => (i, t) => {
    const angle = i * Math.PI;
    const [ax, ay] = aperture(side, angle, closed);
    const weight = Math.pow(Math.sin(angle), 0.6) || 0;
    return {
      x: side * EYE.x + ax,
      y: EYE.y + ay + t * 0.0011 * weight - 0.0002,
      z: shell(ax, ay, EYE.radius + 0.0011) + t * 0.0007,
    };
  };
  return grid(28, 1, lash(false), lash(true));
}

/** Curved iris with flat (planar) UVs, so the radial texture is not distorted. */
export function createIrisGeometry(angle = 0.43): THREE.BufferGeometry {
  const radius = EYE.radius + 0.00012;
  const geometry = new THREE.SphereGeometry(radius, 40, 12, 0, Math.PI * 2, 0, angle);
  geometry.rotateX(Math.PI / 2);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const uv = geometry.attributes.uv as THREE.BufferAttribute;
  const span = 2 * radius * Math.sin(angle);
  for (let i = 0; i < position.count; i += 1) {
    uv.setXY(i, position.getX(i) / span + 0.5, position.getY(i) / span + 0.5);
  }
  return geometry;
}

/* ── nose ─────────────────────────────────────────────────────────────── */

/** How far the nose stands out from the face at (x, y). */
export function noseHeight(x: number, y: number): number {
  const down = smoothstep(0.03, -0.006, y);
  const bridge =
    (0.0035 + 0.0065 * down) *
    Math.exp(-Math.pow(x / (0.0046 + 0.0012 * down), 2)) *
    smoothstep(0.033, 0.016, y) *
    smoothstep(-0.02, -0.008, y);
  const tip = 0.0135 * Math.exp(-((x / 0.0068) ** 2 + ((y + 0.0088) / 0.0066) ** 2));
  const ala = 0.0078 * Math.exp(-(((Math.abs(x) - 0.0094) / 0.0046) ** 2 + ((y + 0.0122) / 0.0052) ** 2));
  const height = Math.pow(bridge ** 4 + tip ** 4 + ala ** 4, 0.25);
  return height * smoothstep(-0.0215, -0.012, y);
}

export function createNoseGeometry(): THREE.BufferGeometry {
  const geometry = grid(56, 72, (i, j) => {
    const x = (i - 0.5) * 0.044;
    const y = -0.027 + j * 0.061;
    const skin = skinAt(x, y);
    // The border dips just under the skin so no seam shows.
    const border = Math.min(i, 1 - i, j, 1 - j);
    const z = skin.z + noseHeight(x, y) + 0.00025 - 0.0003 * (1 - smoothstep(0, 0.1, border));
    return { x, y, z, u: skin.u, v: skin.v };
  });
  matchSkinNormals(geometry, (index) => {
    const i = (index % 57) / 56;
    const j = Math.floor(index / 57) / 72;
    return 1 - smoothstep(0.02, 0.24, Math.min(i, 1 - i, j, 1 - j));
  });
  return geometry;
}

/* ── mouth ────────────────────────────────────────────────────────────── */

const seam = (s: number) => MOUTH_Y + 0.0009 * s * s;
const arch = (s: number) => Math.max(0, 1 - s * s);
const upperDrop = (s: number) => 0.0012 * arch(s);
const lowerDrop = (s: number) => -0.0095 * arch(s);

function onSkin(x: number, y: number, lift: number) {
  return { x, y, z: skinAt(x, y).z + lift };
}

export function createLipGeometry(part: 'upper' | 'lower'): THREE.BufferGeometry {
  const upper = part === 'upper';
  const lip = (open: boolean): Sample => (i, t) => {
    const s = i * 2 - 1;
    const bow = Math.exp(-((s / 0.16) ** 2));
    const height = upper
      ? 0.0058 * Math.pow(arch(s), 0.7) - 0.0013 * bow * arch(s)
      : -0.0072 * Math.pow(arch(s), 0.8);
    const move = open ? (upper ? upperDrop(s) : lowerDrop(s)) : 0;
    const bulge =
      (upper ? 0.0027 : 0.0034) * Math.pow(Math.sin(Math.PI * (0.08 + 0.92 * t)), 0.75) * Math.sqrt(arch(s));
    const y = seam(s) + (upper ? 0.00015 : -0.00015) + height * t + move;
    return onSkin(s * MOUTH_HALF, y, bulge + 0.0002 - 0.0004 * smoothstep(0.85, 1, t));
  };
  return grid(40, 10, lip(false), lip(true));
}

/** The dark line between the lips, which widens into the open mouth. */
export function createMouthGeometry(): THREE.BufferGeometry {
  const mouth = (open: boolean): Sample => (i, t) => {
    const s = i * 1.96 - 0.98;
    const top = seam(s) + 0.0004 + (open ? upperDrop(s) : 0);
    const bottom = seam(s) - 0.0004 + (open ? lowerDrop(s) : 0);
    return onSkin(s * MOUTH_HALF, bottom + (top - bottom) * t, 0.0004);
  };
  return grid(32, 8, mouth(false), mouth(true));
}

export function createTeethGeometry(): THREE.BufferGeometry {
  const teeth = (open: boolean): Sample => (i, t) => {
    const s = i * 1.4 - 0.7;
    const top = seam(s) + 0.0002 + (open ? upperDrop(s) : 0);
    const drop = open ? 0.0034 * (1 - Math.pow(s / 0.75, 4)) : 0.0002;
    return onSkin(s * MOUTH_HALF, top - drop * t, 0.0009);
  };
  return grid(24, 2, teeth(false), teeth(true));
}
