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

/** Shape a point on the unit sphere (y up, z forward) into a skull profile. */
function shapeSkull(v: THREE.Vector3): void {
  const y = v.y;
  const jaw = smoothstep(0.35, -1, y);
  const crown = smoothstep(0.55, 1, y);

  const width = (1 - 0.2 * jaw) * (1 - 0.05 * crown);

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
  x += Math.sign(x) * 0.03 * cheek * side;

  // Chin: flatten the very bottom so it does not read as a ball.
  let yy = y;
  if (yy < -0.62) yy = -0.62 + (yy + 0.62) * 0.65;

  v.set(x, yy, z);
}

export function createHeadGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.SphereGeometry(1, 96, 72);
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

export function createHairGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.SphereGeometry(1, 72, 56, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const vertex = new THREE.Vector3();

  for (let i = 0; i < position.count; i += 1) {
    vertex.fromBufferAttribute(position, i).normalize();
    shapeSkull(vertex);

    // Lift the front edge into a hairline, keep the nape covered.
    const front = Math.max(0, vertex.z);
    vertex.y += 0.72 * Math.pow(front, 1.3) + 0.06 * front * vertex.x;

    // Slightly thicker mass on top than at the sides.
    const top = smoothstep(-0.3, 0.8, vertex.y);
    vertex.x *= 1 + 0.03 * top;
    vertex.z *= 1 + 0.04 * top;

    position.setXYZ(i, vertex.x, vertex.y, vertex.z);
  }

  geometry.scale(HEAD_SCALE.x * 1.06, HEAD_SCALE.y * 1.055, HEAD_SCALE.z * 1.06);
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
export function createHairStrands(count = 420): StrandTransform[] {
  const random = seeded(20260824);
  const strands: StrandTransform[] = [];
  const normal = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const point = new THREE.Vector3();

  for (let i = 0; i < count; i += 1) {
    const theta = Math.acos(1 - random() * 0.62);
    const phi = random() * Math.PI * 2;

    point.set(
      Math.sin(theta) * Math.cos(phi),
      Math.cos(theta),
      Math.sin(theta) * Math.sin(phi),
    );
    shapeSkull(point);

    const front = Math.max(0, point.z);
    point.y += 0.72 * Math.pow(front, 1.3) + 0.06 * front * point.x;

    // Keep strands above the hairline and off the lower back of the neck.
    if (point.z > 0.3 && point.y < 0.2) continue;
    if (point.y < -0.28) continue;

    normal.copy(point).normalize();
    // Sweep the strands backwards from the hairline.
    direction
      .copy(normal)
      .multiplyScalar(0.3)
      .add(new THREE.Vector3(0, 0.55, -0.55))
      .normalize();

    quaternion.setFromUnitVectors(up, direction);

    const scale = new THREE.Vector3(
      HEAD_SCALE.x * 1.035,
      HEAD_SCALE.y * 1.03,
      HEAD_SCALE.z * 1.035,
    );

    const top = smoothstep(-0.2, 0.7, point.y);
    const length = 0.009 + top * 0.012 + random() * 0.005;
    const thickness = 0.7 + random() * 0.6;

    strands.push({
      position: [point.x * scale.x, point.y * scale.y, point.z * scale.z],
      quaternion: [quaternion.x, quaternion.y, quaternion.z, quaternion.w],
      scale: [thickness * 0.0026, length, thickness * 0.0026],
    });
  }

  return strands;
}
