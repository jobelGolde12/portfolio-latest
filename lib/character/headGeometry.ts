import * as THREE from 'three';

/**
 * The character's head and hair are generated here from a shaped sphere.
 * The shape follows the four-view reference: oval-to-square face, broad
 * forehead, defined jaw, medium chin, short dense black hair.
 */

const HEAD_SCALE = new THREE.Vector3(0.091, 0.112, 0.1);

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Lift the hair-cap edge into a hairline at the forehead and above the ears. */
function applyHairline(vertex: THREE.Vector3): void {
  const front = Math.max(0, vertex.z);
  const side = Math.abs(vertex.x);
  vertex.y += 0.74 * Math.pow(front, 0.75) + 0.02 * front * vertex.x;
  vertex.y += 0.3 * smoothstep(0.3, 0.9, side) * (1 - front);
  vertex.y += 0.14 * smoothstep(0.25, 0.8, side) * smoothstep(0.3, 0.95, front);
  const top = smoothstep(-0.3, 0.8, vertex.y);
  vertex.x *= 1 + 0.035 * top;
  vertex.z *= 1 + 0.045 * top;
  const ripple =
    Math.sin(vertex.x * 9 + vertex.y * 7) * 0.011 + Math.sin(vertex.z * 11 - vertex.y * 5) * 0.009;
  vertex.x += ripple;
  vertex.y += ripple * 0.5;
}

/** Shape a point on the unit sphere (y up, z forward) into a skull profile. */
function shapeSkull(v: THREE.Vector3): void {
  const y = v.y;
  const jaw = smoothstep(0.35, -1, y);
  const crown = smoothstep(0.55, 1, y);

  const width = (1 - 0.24 * jaw) * (1 - 0.06 * crown);

  let x = v.x * width;
  let z = v.z;

  // The face plane is flatter than a sphere; the back of the skull is rounder.
  if (z > 0) z *= 1 - 0.11 * smoothstep(0.05, 1, Math.abs(y));
  else z *= 1.06;

  // Brow ridge — gives the eye sockets something to sit under.
  const brow = Math.exp(-Math.pow((y - 0.2) / 0.16, 2)) * Math.max(0, z);
  z += 0.055 * brow;

  // Muzzle mass around the mouth and chin.
  const muzzle = Math.exp(-Math.pow((y + 0.16) / 0.22, 2)) * Math.max(0, z);
  z += 0.03 * muzzle;

  // Eye sockets — the eyeballs sit inside them instead of on the surface.
  const socketX = (Math.abs(v.x) - 0.36) / 0.2;
  const socketY = (y - 0.15) / 0.15;
  const socket = Math.exp(-(socketX * socketX + socketY * socketY)) * smoothstep(0.2, 0.85, z);
  z -= 0.075 * socket;

  // Cheekbones, slightly wider than the jaw.
  const side = smoothstep(0.15, 0.95, Math.abs(v.x));
  const cheek = Math.exp(-Math.pow((y + 0.06) / 0.26, 2));
  x += Math.sign(x) * 0.036 * cheek * side;

  // Temple inset above the cheekbones keeps the forehead from looking round.
  const temple = Math.exp(-Math.pow((y - 0.42) / 0.22, 2));
  x -= Math.sign(x) * 0.018 * temple * side;

  // Slight cheek hollow under the cheekbone — reads as a real jaw structure.
  const hollow = Math.exp(-Math.pow((y + 0.34) / 0.2, 2));
  x -= Math.sign(x) * 0.014 * hollow * side;

  // Jaw corner: a little width where the jaw turns, narrowing toward the chin.
  const jawCorner = Math.exp(-Math.pow((y + 0.52) / 0.16, 2)) * side;
  x += Math.sign(x) * 0.008 * jawCorner;

  // Chin: flatten the very bottom and push the front forward slightly.
  let yy = y;
  if (yy < -0.62) yy = -0.62 + (yy + 0.62) * 0.65;
  if (z > 0) {
    const chin = Math.exp(-Math.pow((y + 0.8) / 0.2, 2)) * (1 - Math.abs(v.x) * 0.8);
    z += 0.042 * chin * smoothstep(0.35, 1, z);
  }

  // Jaw underside: compress the lower pole into a shallow dome so the neck
  // meets a real surface. Without this, the sphere's bottom spike leaves a
  // ragged seam where the head and neck overlap.
  if (yy < -0.5) {
    const t = Math.min(1, (-0.5 - yy) / 0.5);
    yy = -0.5 - t * 0.13;
    const narrow = 1 - 0.22 * t * t;
    x *= narrow;
    z *= 0.88 + 0.12 * narrow;
  }

  // Subtle asymmetry: one side of the face is slightly fuller.
  if (v.x > 0) x *= 1.008;

  v.set(x, yy, z);
}

export function createHeadGeometry(widthSegments = 112, heightSegments = 84): THREE.BufferGeometry {
  const geometry = new THREE.SphereGeometry(1, widthSegments, heightSegments);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const vertex = new THREE.Vector3();

  for (let i = 0; i < position.count; i += 1) {
    vertex.fromBufferAttribute(position, i).normalize();
    shapeSkull(vertex);
    position.setXYZ(i, vertex.x, vertex.y, vertex.z);
  }

  geometry.scale(HEAD_SCALE.x, HEAD_SCALE.y, HEAD_SCALE.z);

  // Subtle natural asymmetry — real faces are never mirror-perfect.
  for (let i = 0; i < position.count; i += 1) {
    vertex.fromBufferAttribute(position, i);
    position.setX(i, vertex.x + vertex.y * 0.0016);
  }

  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function createHairGeometry(
  widthSegments = 112,
  heightSegments = 84,
): THREE.BufferGeometry {
  const geometry = new THREE.SphereGeometry(
    1,
    widthSegments,
    heightSegments,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.62,
  );
  // (sides and back of the cap are kept; the hairline is lifted below)
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const vertex = new THREE.Vector3();

  for (let i = 0; i < position.count; i += 1) {
    vertex.fromBufferAttribute(position, i).normalize();
    shapeSkull(vertex);
    applyHairline(vertex);
    position.setXYZ(i, vertex.x, vertex.y, vertex.z);
  }

  geometry.scale(HEAD_SCALE.x * 1.022, HEAD_SCALE.y * 1.045, HEAD_SCALE.z * 1.022);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export interface StrandTransform {
  position: [number, number, number];
  quaternion: [number, number, number, number];
  scale: [number, number, number];
}

/** Deterministic pseudo-random generator so hair is identical on every render. */
function seeded(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

/** Short strands that break up the hair silhouette and catch the key light. */
export function createHairStrands(count = 700): StrandTransform[] {
  const random = seeded(20260824);
  const strands: StrandTransform[] = [];
  const normal = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const point = new THREE.Vector3();
  const sweep = new THREE.Vector3(0, 0.55, -0.55);

  const scale = new THREE.Vector3(
    HEAD_SCALE.x * 1.026,
    HEAD_SCALE.y * 1.026,
    HEAD_SCALE.z * 1.026,
  );

  let attempts = 0;
  while (strands.length < count && attempts < count * 4) {
    attempts += 1;
    const theta = Math.acos(1 - random() * 0.66);
    const phi = random() * Math.PI * 2;

    point.set(
      Math.sin(theta) * Math.cos(phi),
      Math.cos(theta),
      Math.sin(theta) * Math.sin(phi),
    );
    shapeSkull(point);
    applyHairline(point);

    // Keep strands above the hairline and off the lower back of the neck.
    if (point.z > 0.25 && point.y < 0.26) continue;
    if (point.y < -0.26) continue;

    normal.copy(point).normalize();
    // Strands lie almost flat along the surface and sweep back, so they read
    // as hair texture instead of grass spikes.
    direction
      .copy(normal)
      .multiplyScalar(0.82)
      .add(sweep.clone().multiplyScalar(0.28))
      .add(new THREE.Vector3((random() - 0.5) * 0.3, (random() - 0.5) * 0.16, (random() - 0.5) * 0.26))
      .normalize();

    quaternion.setFromUnitVectors(up, direction);

    const top = smoothstep(-0.2, 0.7, point.y);
    const length = 0.0035 + top * 0.004 + random() * 0.0025;
    const thickness = 0.5 + random() * 0.45;

    strands.push({
      position: [point.x * scale.x, point.y * scale.y, point.z * scale.z],
      quaternion: [quaternion.x, quaternion.y, quaternion.z, quaternion.w],
      scale: [thickness * 0.0024, length, thickness * 0.0024],
    });
  }

  return strands;
}
