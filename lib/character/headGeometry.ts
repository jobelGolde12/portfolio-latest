import * as THREE from 'three';

/**
 * The character's head is generated here from a shaped sphere.
 * The shape follows the four-view reference: oval-to-square face, broad
 * forehead, defined jaw, medium chin, short dense black hair.
 */

export const HEAD_SCALE = new THREE.Vector3(0.091, 0.112, 0.1);

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Lower-face outline: [sphere y, height, half width, front depth, back depth]. */
const JAW: number[][] = [
  [0, 0, 0.93, 1.02, 1.06],
  [-0.2, -0.18, 0.86, 0.96, 1.02],
  [-0.4, -0.36, 0.755, 0.9, 0.9],
  [-0.6, -0.54, 0.63, 0.85, 0.7],
  [-0.75, -0.68, 0.51, 0.83, 0.5],
  [-0.87, -0.775, 0.39, 0.77, 0.34],
  [-0.95, -0.815, 0.25, 0.6, 0.22],
  [-1, -0.83, 0, 0, 0],
];

function profile(y: number, column: number): number {
  let i = 1;
  while (i < JAW.length - 1 && JAW[i][0] > y) i += 1;
  const a = JAW[i - 1];
  const b = JAW[i];
  const k = column + 1;
  const t = (a[0] - y) / (a[0] - b[0]);
  // Hermite interpolation, so the jawline has no creases between table rows.
  const slope = (j: number) => {
    const p = JAW[Math.max(0, j - 1)];
    const q = JAW[Math.min(JAW.length - 1, j + 1)];
    return ((q[k] - p[k]) / (p[0] - q[0])) * (a[0] - b[0]);
  };
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * a[k] +
    (t3 - 2 * t2 + t) * slope(i - 1) +
    (3 * t2 - 2 * t3) * b[k] +
    (t3 - t2) * slope(i)
  );
}

/** Shape a point on the unit sphere (y up, z forward) into a skull profile. */
export function shapeSkull(v: THREE.Vector3): void {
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

  // Lower face: an explicit oval-to-square outline with a tapered jaw and a longer chin.
  let yy = y;
  x *= 0.93 + 0.07 * smoothstep(0, 0.7, y);
  if (y < 0) {
    const ring = Math.max(1e-6, Math.sqrt(v.x * v.x + v.z * v.z));
    const across = v.x / ring;
    const ahead = v.z / ring;
    const depth = ahead > 0 ? profile(y, 2) : profile(y, 3);
    const blend = smoothstep(0, -0.34, y);
    x += (across * profile(y, 1) - x) * blend;
    z += (Math.sign(ahead) * Math.pow(Math.abs(ahead), 0.88) * depth - z) * blend;
    yy += (profile(y, 0) - yy) * blend;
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
