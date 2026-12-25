import * as THREE from 'three';
import { HEAD_SCALE, shapeSkull, smoothstep } from './headGeometry';

/**
 * Strand-based hair: a short textured crop, swept to one side, tapered at the
 * sides and nape. Every strand is a thin tapered ribbon that follows the skull;
 * all of them are merged into one geometry, so the hair costs one draw call.
 * The ribbons are turned toward the camera in the vertex shader (hairMaterial).
 */

/** Hairline height (unit-sphere y) by angle away from the face: 0 front, PI back. */
const HAIRLINE: [number, number][] = [
  [0, 0.65], [0.4, 0.66], [0.72, 0.61], [0.98, 0.42], [1.16, 0.2], [1.3, 0.06],
  [1.42, 0.3], [1.66, 0.34], [1.9, 0.2], [2.12, -0.14], [2.6, -0.34], [Math.PI, -0.4],
];

/** Signed distance above the hairline, in unit-sphere units. Negative is bare skin. */
function aboveHairline(d: THREE.Vector3): number {
  const az = Math.abs(Math.atan2(d.x, d.z));
  let i = 1;
  while (i < HAIRLINE.length - 1 && HAIRLINE[i][0] < az) i += 1;
  const [a0, y0] = HAIRLINE[i - 1];
  const [a1, y1] = HAIRLINE[i];
  const edge = y0 + (y1 - y0) * smoothstep(a0, a1, az);
  // Small irregularities so the edge never reads as a drawn line.
  const ragged = Math.sin(az * 23 + d.y * 7) * 0.012 + Math.sin(az * 57) * 0.008;
  return d.y - edge - ragged;
}

/** Point on the skull surface for a unit direction, matching the head mesh. */
function skinPoint(d: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
  out.copy(d);
  shapeSkull(out);
  out.multiply(HEAD_SCALE);
  out.x += out.y * 0.0016;
  return out;
}

const t1 = new THREE.Vector3();
const t2 = new THREE.Vector3();
const pa = new THREE.Vector3();
const pb = new THREE.Vector3();
const pc = new THREE.Vector3();

function skinNormal(d: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
  t1.set(0, 1, 0).cross(d);
  if (t1.lengthSq() < 1e-6) t1.set(1, 0, 0);
  t1.normalize();
  t2.crossVectors(d, t1).normalize();
  skinPoint(d, pa);
  skinPoint(pb.copy(d).addScaledVector(t1, 0.02).normalize(), pb).sub(pa);
  skinPoint(pc.copy(d).addScaledVector(t2, 0.02).normalize(), pc).sub(pa);
  out.crossVectors(pb, pc).normalize();
  if (out.dot(d) < 0) out.negate();
  return out;
}

const CROWN = new THREE.Vector3(-0.18, 0.82, -0.55).normalize();
const SWEEP = new THREE.Vector3(0.85, 0.3, -0.4).normalize();
const DOWN = new THREE.Vector3(0, -1, -0.3).normalize();

/** 1 on the longer top section, 0 on the faded sides and nape. */
function topWeight(d: THREE.Vector3): number {
  return smoothstep(0.5, 0.82, d.y + Math.max(0, d.z) * 0.12);
}

/** Direction the hair is combed at a given point (tangent to the unit sphere). */
function flowAt(d: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
  const top = topWeight(d);
  const front = smoothstep(0.05, 0.6, d.z) * top;
  out.copy(d).sub(CROWN).normalize();
  out.lerp(DOWN, 1 - top);
  out.lerp(SWEEP, front * 0.92);
  out.addScaledVector(d, -out.dot(d));
  return out.normalize();
}

function seeded(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function randomDirection(random: () => number, out: THREE.Vector3): THREE.Vector3 {
  const y = random() * 1.45 - 0.45;
  const phi = random() * Math.PI * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  return out.set(r * Math.cos(phi), y, r * Math.sin(phi));
}

/** Locks of hair: neighbouring strands share a path and gather toward the tip. */
const PER_LOCK = 16;

export function createHairStrandGeometry(count: number, segments: number): THREE.BufferGeometry {
  const random = seeded(20260824);
  const nodes = segments + 1;
  const position: number[] = [];
  const normal: number[] = [];
  const tangent: number[] = [];
  const color: number[] = [];
  const offset: number[] = [];
  const index: number[] = [];

  // Fewer strands (low tiers) are drawn wider to keep the same coverage.
  const widthScale = Math.sqrt(14000 / count);
  // Smaller locks on low tiers, so sparse hair still covers evenly.
  const perLock = count < 8000 ? PER_LOCK / 2 : PER_LOCK;

  const lockRoot = new THREE.Vector3();
  const root = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const flow = new THREE.Vector3();
  const n = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const lock: THREE.Vector3[] = Array.from({ length: nodes }, () => new THREE.Vector3());
  const path: THREE.Vector3[] = Array.from({ length: nodes }, () => new THREE.Vector3());
  const normals: THREE.Vector3[] = Array.from({ length: nodes }, () => new THREE.Vector3());

  const base = new THREE.Color();
  const dark = new THREE.Color('#0b0908');
  const brown = new THREE.Color('#33231a');

  let made = 0;
  let vertex = 0;

  /** Grow one path over the scalp from `start`, writing `nodes` points. */
  const grow = (
    start: THREE.Vector3,
    out: THREE.Vector3[],
    length: number,
    lift: number,
    twist: number,
    wave: number,
    phase: number,
    keepNormals: boolean,
  ) => {
    dir.copy(start);
    for (let i = 0; i < nodes; i += 1) {
      const s = i / segments;
      skinNormal(dir, n);
      const height = 0.0006 + lift * (1 - (1 - s) * (1 - s));
      skinPoint(dir, out[i]).addScaledVector(n, height);
      if (keepNormals) normals[i].copy(n);
      flowAt(dir, flow);
      flow.applyAxisAngle(dir, twist + Math.sin(phase + s * 7) * wave);
      // 0.1 is roughly one unit-sphere radius in metres.
      dir.addScaledVector(flow, length / segments / 0.1).normalize();
    }
  };

  let attempts = 0;
  while (made < count && attempts < count) {
    attempts += 1;
    randomDirection(random, lockRoot);
    if (aboveHairline(lockRoot) < 0) continue;

    const lockTwist = (random() - 0.5) * 0.45;
    const lockPhase = random() * Math.PI * 2;
    const lockLength = 0.8 + random() * 0.45;
    const lockLift = 0.65 + random() * 0.7;

    const lockTop = topWeight(lockRoot);
    const lockFront = smoothstep(0.1, 0.75, lockRoot.z) * lockTop;
    grow(
      lockRoot, lock,
      (0.011 + lockTop * 0.022 + lockFront * 0.012) * lockLength,
      (0.0016 + lockTop * 0.0075 + lockFront * 0.011) * lockLift,
      lockTwist, 0.18, lockPhase, false,
    );

    for (let c = 0; c < perLock && made < count; c += 1) {
      root
        .copy(lockRoot)
        .add(t1.set(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(0.13))
        .normalize();
      const clearance = aboveHairline(root);
      if (clearance < 0) continue;

      // Short, fine hair right at the edge; a smooth fade low on the sides.
      const edge = smoothstep(0, 0.13, clearance);
      const top = topWeight(root);
      const front = smoothstep(0.1, 0.75, root.z) * top;
      const fade = smoothstep(-0.35, 0.45, root.y);
      const flyaway = random() < 0.035;
      const length =
        (0.011 + top * 0.022 + front * 0.012) * lockLength *
        (0.75 + random() * 0.45) * (0.3 + 0.7 * edge) * (0.45 + 0.55 * fade);
      const lift =
        (0.0016 + top * 0.0075 + front * 0.011) * lockLift *
        (0.7 + random() * 0.55) * edge * (0.35 + 0.65 * fade) * (flyaway ? 1.4 : 1);

      grow(root, path, length, lift, lockTwist + (random() - 0.5) * 0.3,
        flyaway ? 0.3 : 0.14, random() * 6.28, true);

      // Pull the tips together so the hair separates into visible locks.
      const gather = flyaway ? 0 : (0.25 + top * 0.5) * edge;
      for (let i = 1; i < nodes; i += 1) {
        path[i].lerp(lock[i], gather * Math.pow(i / segments, 1.6));
      }

      const shine = random();
      base.copy(dark).lerp(brown, shine * shine * shine);
      const width = (0.00017 + random() * 0.00011) * widthScale * (0.5 + 0.5 * edge);

      for (let i = 0; i < nodes; i += 1) {
        const s = i / segments;
        tan.subVectors(path[Math.min(i + 1, segments)], path[Math.max(i - 1, 0)]).normalize();
        // Darker at the root, where neighbouring hair blocks the light.
        const shade = 0.55 + 0.75 * s;
        const half = width * (1 - 0.85 * s * s);
        for (const side of [-1, 1]) {
          position.push(path[i].x, path[i].y, path[i].z);
          normal.push(normals[i].x, normals[i].y, normals[i].z);
          tangent.push(tan.x, tan.y, tan.z, 1);
          color.push(base.r * shade, base.g * shade, base.b * shade);
          offset.push(side * half);
        }
        if (i < segments) {
          const v = vertex + i * 2;
          index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
        }
      }
      vertex += nodes * 2;
      made += 1;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(index);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute('tangent', new THREE.Float32BufferAttribute(tangent, 4));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  geometry.setAttribute('strandOffset', new THREE.Float32BufferAttribute(offset, 1));
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * The scalp underneath the strands. Its opacity fades out at the hairline and
 * thins on the lower sides, so skin shows through like a real short taper.
 */
export function createScalpGeometry(
  widthSegments = 112,
  heightSegments = 84,
): THREE.BufferGeometry {
  const geometry = new THREE.SphereGeometry(1, widthSegments, heightSegments, 0, Math.PI * 2, 0, Math.PI * 0.68);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const color = new Float32Array(position.count * 4);
  const random = seeded(7);
  const d = new THREE.Vector3();
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();

  for (let i = 0; i < position.count; i += 1) {
    d.fromBufferAttribute(position, i).normalize();
    skinNormal(d, n);
    skinPoint(d, p).addScaledVector(n, 0.0005);
    position.setXYZ(i, p.x, p.y, p.z);
    const clearance = aboveHairline(d);
    const density = 0.62 + 0.38 * smoothstep(-0.25, 0.55, d.y);
    const alpha = smoothstep(-0.03, 0.12, clearance) * density * (0.9 + random() * 0.1);
    color.set([1, 1, 1, alpha], i * 4);
  }

  geometry.setAttribute('color', new THREE.BufferAttribute(color, 4));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}
