import * as THREE from 'three';

/**
 * Procedural PBR texture library.
 *
 * Every texture is generated in the browser from seeded noise and cached for
 * the page lifetime. No image files, no network requests, deterministic output.
 */

/* ── seeded noise helpers ────────────────────────────────────────────────── */

function hash2(x: number, y: number, seed: number): number {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Value noise that wraps every `px` cells in x and `py` cells in y. */
function periodicNoise(x: number, y: number, px: number, py: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const wrapX = (n: number) => ((n % px) + px) % px;
  const wrapY = (n: number) => ((n % py) + py) % py;
  const a = hash2(wrapX(xi), wrapY(yi), seed);
  const b = hash2(wrapX(xi + 1), wrapY(yi), seed);
  const c = hash2(wrapX(xi), wrapY(yi + 1), seed);
  const d = hash2(wrapX(xi + 1), wrapY(yi + 1), seed);
  const u = smooth(xf);
  const v = smooth(yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Tileable fbm over u,v in [0,1). `fx`/`fy` are integer base frequencies. */
function periodicFbm(
  u: number,
  v: number,
  fx: number,
  fy: number,
  seed: number,
  octaves = 4,
): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  for (let o = 0; o < octaves; o += 1) {
    const mult = 1 << o;
    sum +=
      periodicNoise(u * fx * mult, v * fy * mult, fx * mult, fy * mult, seed + o * 97) * amp;
    norm += amp;
    amp *= 0.5;
  }
  return sum / norm;
}

export function seededRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/* ── data texture builders ───────────────────────────────────────────────── */

function makeDataTexture(
  data: Uint8Array,
  size: number,
  srgb: boolean,
  anisotropy: number,
): THREE.DataTexture {
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = anisotropy;
  texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function normalFromHeight(height: Float32Array, size: number, strength: number): Uint8Array {
  const out = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    const yPrev = ((y - 1 + size) % size) * size;
    const yNext = ((y + 1) % size) * size;
    const row = y * size;
    for (let x = 0; x < size; x += 1) {
      const xPrev = (x - 1 + size) % size;
      const xNext = (x + 1) % size;
      const left = height[row + xPrev];
      const right = height[row + xNext];
      const down = height[yPrev + x];
      const up = height[yNext + x];
      let nx = (left - right) * strength;
      let ny = (down - up) * strength;
      let nz = 1;
      const len = Math.hypot(nx, ny, nz);
      nx /= len;
      ny /= len;
      nz /= len;
      const i = (row + x) * 4;
      out[i] = Math.round((nx * 0.5 + 0.5) * 255);
      out[i + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      out[i + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      out[i + 3] = 255;
    }
  }
  return out;
}

interface SurfaceSample {
  r: number;
  g: number;
  b: number;
  height: number;
  rough: number;
}

interface SurfaceSet {
  map: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
  normalMap: THREE.DataTexture;
}

function buildSurface(
  size: number,
  normalStrength: number,
  anisotropy: number,
  sample: (u: number, v: number) => SurfaceSample,
): SurfaceSet {
  const albedo = new Uint8Array(size * size * 4);
  const rough = new Uint8Array(size * size * 4);
  const height = new Float32Array(size * size);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;
      const s = sample(u, v);
      const i = (y * size + x) * 4;
      albedo[i] = Math.round(clamp01(s.r) * 255);
      albedo[i + 1] = Math.round(clamp01(s.g) * 255);
      albedo[i + 2] = Math.round(clamp01(s.b) * 255);
      albedo[i + 3] = 255;
      const rv = Math.round(clamp01(s.rough) * 255);
      rough[i] = rv;
      rough[i + 1] = rv;
      rough[i + 2] = rv;
      rough[i + 3] = 255;
      height[y * size + x] = s.height;
    }
  }

  return {
    map: makeDataTexture(albedo, size, true, anisotropy),
    roughnessMap: makeDataTexture(rough, size, false, anisotropy),
    normalMap: makeDataTexture(
      normalFromHeight(height, size, normalStrength),
      size,
      false,
      anisotropy,
    ),
  };
}

/* ── cached texture generators ───────────────────────────────────────────── */

const cache = new Map<string, SurfaceSet | THREE.CanvasTexture>();

function cachedSet(key: string, build: () => SurfaceSet): SurfaceSet {
  const hit = cache.get(key);
  if (hit) return hit as SurfaceSet;
  const created = build();
  cache.set(key, created);
  return created;
}

function cachedCanvas(key: string, build: () => THREE.CanvasTexture): THREE.CanvasTexture {
  const hit = cache.get(key);
  if (hit) return hit as THREE.CanvasTexture;
  const created = build();
  cache.set(key, created);
  return created;
}

/** Warm walnut for the desk top and wood panels. Grain runs along U. */
export function getWoodTextures(): SurfaceSet {
  return cachedSet('wood', () =>
    buildSurface(512, 3.4, 4, (u, v) => {
      const warp = periodicFbm(u, v, 2, 3, 11, 3);
      const streak = periodicFbm(u, v, 2, 26, 23, 3);
      const fine = periodicFbm(u, v, 6, 64, 41, 2);
      const blotch = periodicFbm(u, v, 2, 2, 71, 2);
      const ring = 0.5 + 0.5 * Math.sin((v * 8 + warp * 1.7 + streak * 0.7) * Math.PI * 2);
      const t = ring * 0.5 + fine * 0.32 + blotch * 0.18;
      const dark = [0.17, 0.105, 0.065];
      const light = [0.47, 0.315, 0.195];
      const mineral = streak < 0.3 ? 0.86 : 1;
      return {
        r: mix(dark[0], light[0], t) * mineral,
        g: mix(dark[1], light[1], t) * mineral,
        b: mix(dark[2], light[2], t) * mineral,
        height: t * 0.55 + fine * 0.45,
        rough: 0.38 + t * 0.16 + fine * 0.08,
      };
    }),
  );
}

/** Dark wide-plank wood floor with subtle seam lines. Planks run along U. */
export function getFloorTextures(): SurfaceSet {
  return cachedSet('floor', () =>
    buildSurface(512, 2.6, 4, (u, v) => {
      const planks = 4;
      const index = Math.floor(v * planks);
      const local = v * planks - index;
      const offset = hash2(index, 3, 91);
      const uu = (u + offset) % 1;
      const seamDist = Math.min(local, 1 - local);
      const seam = seamDist < 0.03 ? mix(0.28, 1, seamDist / 0.03) : 1;
      const plankTone = 0.86 + hash2(index, 7, 5) * 0.26;
      const warp = periodicFbm(uu, v, 2, 3, 55 + index * 17, 2);
      const grain = periodicFbm(uu, v, 2, 40, 100 + index * 31, 3);
      const fine = periodicFbm(uu, v, 6, 80, 131, 2);
      const ring = 0.5 + 0.5 * Math.sin((v * 6 + warp * 1.4 + grain * 1.1) * Math.PI * 2);
      const t = ring * 0.45 + grain * 0.35 + fine * 0.2;
      const dark = [0.085, 0.068, 0.056];
      const light = [0.22, 0.175, 0.14];
      const shade = seam * plankTone;
      return {
        r: mix(dark[0], light[0], t) * shade,
        g: mix(dark[1], light[1], t) * shade,
        b: mix(dark[2], light[2], t) * shade,
        height: seamDist < 0.03 ? 0.02 : t * 0.6 + fine * 0.4,
        rough: 0.5 + t * 0.16 + (1 - seam) * 0.25,
      };
    }),
  );
}

/** Matte plaster / acoustic wall with faint trowel variation. */
export function getWallTextures(): SurfaceSet {
  return cachedSet('wall', () =>
    buildSurface(256, 1.8, 2, (u, v) => {
      const broad = periodicFbm(u, v, 2, 2, 7, 3);
      const fine = periodicFbm(u, v, 16, 16, 19, 3);
      const tone = 0.9 + broad * 0.2;
      return {
        r: 0.135 * tone,
        g: 0.125 * tone,
        b: 0.115 * tone,
        height: broad * 0.3 + fine * 0.7,
        rough: 0.82 + fine * 0.12,
      };
    }),
  );
}

/** Skin micro-detail: pores, subtle mottling, oily/rough zones. */
export function getSkinTextures(): SurfaceSet {
  return cachedSet('skin', () =>
    buildSurface(256, 1.1, 4, (u, v) => {
      const broad = periodicFbm(u, v, 3, 3, 29, 2);
      const pores = periodicFbm(u, v, 48, 48, 3, 2);
      const cells = periodicFbm(u, v, 90, 90, 17, 1);
      const mottle = periodicFbm(u, v, 5, 5, 61, 2);
      const height = pores * 0.45 + cells * 0.55;
      const red = (mottle - 0.5) * 0.055;
      const cool = (broad - 0.5) * 0.025;
      return {
        r: 0.68 + red - pores * 0.03,
        g: 0.49 + red * 0.35 - pores * 0.028,
        b: 0.375 - red * 0.2 + cool - pores * 0.02,
        height,
        rough: 0.5 + broad * 0.14 + pores * 0.08,
      };
    }),
  );
}

/** Wool twill for the suit jacket. */
export function getWoolTextures(): SurfaceSet {
  return cachedSet('wool', () =>
    buildSurface(256, 1.6, 4, (u, v) => {
      const twill = 0.5 + 0.5 * Math.sin((u * 64 + v * 64) * Math.PI * 2);
      const weft = 0.5 + 0.5 * Math.sin(v * 128 * Math.PI * 2);
      const fuzz = periodicFbm(u, v, 24, 24, 13, 2);
      const height = twill * 0.45 + weft * 0.15 + fuzz * 0.4;
      const shade = 0.86 + twill * 0.09 + fuzz * 0.08;
      return {
        r: shade,
        g: shade,
        b: shade,
        height,
        rough: 0.74 + fuzz * 0.16,
      };
    }),
  );
}

/** Fine cotton weave for the shirt and rug. */
export function getCottonTextures(): SurfaceSet {
  return cachedSet('cotton', () =>
    buildSurface(256, 1.2, 4, (u, v) => {
      const weaveU = 0.5 + 0.5 * Math.sin(u * 160 * Math.PI * 2);
      const weaveV = 0.5 + 0.5 * Math.sin(v * 160 * Math.PI * 2);
      const weave = weaveU * weaveV;
      const fuzz = periodicFbm(u, v, 32, 32, 23, 2);
      const height = weave * 0.55 + fuzz * 0.45;
      const shade = 0.88 + weave * 0.07 + fuzz * 0.06;
      return {
        r: shade,
        g: shade,
        b: shade,
        height,
        rough: 0.82 + fuzz * 0.1,
      };
    }),
  );
}

/** Leather grain for the chair and desk mat. */
export function getLeatherTextures(): SurfaceSet {
  return cachedSet('leather', () =>
    buildSurface(256, 1.8, 4, (u, v) => {
      const cell = periodicFbm(u, v, 16, 16, 31, 2);
      const ridged = 1 - Math.abs(cell * 2 - 1);
      const crease = periodicFbm(u, v, 5, 5, 47, 2);
      const height = ridged * 0.65 + crease * 0.35;
      const shade = 0.86 + cell * 0.1;
      return {
        r: shade,
        g: shade,
        b: shade,
        height,
        rough: 0.44 + cell * 0.2,
      };
    }),
  );
}

/* ── canvas textures ─────────────────────────────────────────────────────── */

function canvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
  srgb = true,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** Hazel-brown iris with radial fibres and a dark limbal ring. */
export function getIrisTexture(): THREE.CanvasTexture {
  return cachedCanvas('iris', () => {
    const texture = canvasTexture(256, 256, (ctx, w, h) => {
      const cx = w / 2;
      const cy = h / 2;
      const radius = w / 2;
      const random = seededRandom(4242);

      const base = ctx.createRadialGradient(cx, cy, radius * 0.18, cx, cy, radius);
      base.addColorStop(0, '#3a2412');
      base.addColorStop(0.45, '#6b4521');
      base.addColorStop(0.78, '#57361a');
      base.addColorStop(1, '#1c1108');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);

      // Radial fibres
      for (let i = 0; i < 260; i += 1) {
        const angle = random() * Math.PI * 2;
        const inner = radius * (0.24 + random() * 0.1);
        const outer = radius * (0.72 + random() * 0.24);
        const light = random() > 0.45;
        ctx.strokeStyle = light
          ? `rgba(172, 122, 62, ${0.1 + random() * 0.25})`
          : `rgba(34, 20, 10, ${0.12 + random() * 0.3})`;
        ctx.lineWidth = 0.7 + random() * 1.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        ctx.stroke();
      }

      // Collarette ring
      ctx.strokeStyle = 'rgba(148, 100, 48, 0.35)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.42, 0, Math.PI * 2);
      ctx.stroke();

      // Limbal ring
      ctx.strokeStyle = 'rgba(14, 9, 5, 0.85)';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 6, 0, Math.PI * 2);
      ctx.stroke();

      // Dark centre behind the pupil mesh
      const inner = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.24);
      inner.addColorStop(0, 'rgba(4, 3, 2, 1)');
      inner.addColorStop(1, 'rgba(4, 3, 2, 0)');
      ctx.fillStyle = inner;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.24, 0, Math.PI * 2);
      ctx.fill();
    });
    texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  });
}

/** Laptop display: a dark code editor with syntax-coloured token bars. */
export function getScreenTexture(): THREE.CanvasTexture {
  return cachedCanvas('screen', () => {
    const texture = canvasTexture(640, 400, (ctx, w, h) => {
      const random = seededRandom(9001);

      ctx.fillStyle = '#070b12';
      ctx.fillRect(0, 0, w, h);

      // Title / tab bar
      ctx.fillStyle = '#0e141f';
      ctx.fillRect(0, 0, w, 26);
      ctx.fillStyle = '#1c2636';
      ctx.fillRect(0, 25, w, 1);
      (['#e06c5a', '#e0b45a', '#6cc974'] as const).forEach((color, index) => {
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.arc(14 + index * 13, 13, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#1a2433';
      ctx.fillRect(70, 0, 112, 26);
      ctx.fillStyle = '#8fb0dd';
      ctx.globalAlpha = 0.7;
      ctx.fillRect(84, 10, 62, 5);
      ctx.globalAlpha = 1;

      // Sidebar
      ctx.fillStyle = '#0b111b';
      ctx.fillRect(0, 26, 112, h - 26 - 20);
      ctx.fillStyle = '#141c29';
      ctx.fillRect(112, 26, 1, h - 46);
      for (let i = 0; i < 12; i += 1) {
        const y = 42 + i * 22;
        const indent = (i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2) * 8;
        ctx.fillStyle = i === 4 ? '#20304a' : '#131c2a';
        ctx.fillRect(8, y - 4, 96, 14);
        ctx.fillStyle = i === 4 ? '#9dc2f5' : '#5a6c85';
        ctx.globalAlpha = 0.75;
        ctx.fillRect(14 + indent, y, 52 + random() * 26, 5);
        ctx.globalAlpha = 1;
      }

      // Editor code lines
      const tokens = ['#7fb4ff', '#cfd8e6', '#7ec8a0', '#e0a56e', '#b49ee8', '#6f8fb5'];
      const gutterX = 126;
      const codeX = 158;
      ctx.font = '11px monospace';
      ctx.fillStyle = '#38465c';
      for (let line = 0; line < 19; line += 1) {
        const y = 44 + line * 17;
        if (line === 6) {
          ctx.fillStyle = 'rgba(120, 160, 220, 0.08)';
          ctx.fillRect(118, y - 11, w - 130, 16);
        }
        ctx.fillStyle = '#33415a';
        ctx.fillText(String(12 + line), gutterX, y);
      }
      for (let line = 0; line < 19; line += 1) {
        const y = 40 + line * 17;
        const indent = [0, 1, 1, 2, 2, 2, 1, 1, 2, 3, 3, 2, 1, 0, 1, 2, 2, 1, 0][line] * 16;
        let x = codeX + indent;
        const count = 1 + Math.floor(random() * 4);
        for (let t = 0; t < count; t += 1) {
          const width = 14 + random() * 66;
          if (x + width > w - 18) break;
          ctx.fillStyle = tokens[Math.floor(random() * tokens.length)];
          ctx.globalAlpha = 0.82;
          ctx.fillRect(x, y, width, 6);
          ctx.globalAlpha = 1;
          x += width + 8;
        }
      }

      // Cursor
      ctx.fillStyle = '#dfe9ff';
      ctx.globalAlpha = 0.85;
      ctx.fillRect(codeX + 16 + 74, 40 + 6 * 17 - 8, 1.5, 11);
      ctx.globalAlpha = 1;

      // Status bar
      ctx.fillStyle = '#12243a';
      ctx.fillRect(0, h - 20, w, 20);
      ctx.fillStyle = '#5d90c8';
      ctx.globalAlpha = 0.5;
      ctx.fillRect(12, h - 12, 44, 4);
      ctx.fillRect(w - 110, h - 12, 40, 4);
      ctx.fillRect(w - 58, h - 12, 30, 4);
      ctx.globalAlpha = 1;

      // Subtle screen vignette (glass falloff)
      const vignette = ctx.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, w * 0.62);
      vignette.addColorStop(0, 'rgba(0,0,0,0)');
      vignette.addColorStop(1, 'rgba(0,0,0,0.4)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);
    });
    texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  });
}

/** Framed artwork: minimal warm abstract print for the studio wall. */
export function getPrintTexture(): THREE.CanvasTexture {
  return cachedCanvas('print', () => {
    const texture = canvasTexture(480, 600, (ctx, w, h) => {
      const random = seededRandom(777);

      const paper = ctx.createLinearGradient(0, 0, w, h);
      paper.addColorStop(0, '#d9d0c1');
      paper.addColorStop(1, '#c4b6a3');
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, w, h);

      // Charcoal field
      ctx.fillStyle = '#2b2b2d';
      ctx.beginPath();
      ctx.arc(w * 0.56, h * 0.38, w * 0.27, 0, Math.PI * 2);
      ctx.fill();

      // Terracotta half circle
      ctx.fillStyle = '#a9623f';
      ctx.beginPath();
      ctx.arc(w * 0.56, h * 0.38, w * 0.2, Math.PI * 0.15, Math.PI * 1.05);
      ctx.lineTo(w * 0.56, h * 0.38);
      ctx.closePath();
      ctx.fill();

      // Horizon block
      ctx.fillStyle = 'rgba(43, 43, 45, 0.85)';
      ctx.fillRect(w * 0.14, h * 0.7, w * 0.72, 3);
      ctx.fillStyle = 'rgba(43, 43, 45, 0.5)';
      for (let i = 0; i < 5; i += 1) {
        ctx.fillRect(w * 0.14, h * 0.75 + i * 12, w * (0.4 - i * 0.05), 2);
      }

      // Fine grain
      for (let i = 0; i < 2400; i += 1) {
        ctx.fillStyle = `rgba(${random() > 0.5 ? 255 : 0},${random() > 0.5 ? 250 : 20},${
          random() > 0.5 ? 240 : 20
        },${0.015 + random() * 0.03})`;
        ctx.fillRect(random() * w, random() * h, 1.4, 1.4);
      }

      // Inner border (mat edge shadow)
      ctx.strokeStyle = 'rgba(40, 30, 20, 0.18)';
      ctx.lineWidth = 6;
      ctx.strokeRect(12, 12, w - 24, h - 24);
    });
    texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  });
}

/* ── helpers ─────────────────────────────────────────────────────────────── */

/** Clone a texture with a per-material repeat, rotation and anisotropy. */
export function withRepeat(
  texture: THREE.Texture,
  repeatX: number,
  repeatY: number,
  anisotropy = 4,
  rotation = 0,
): THREE.Texture {
  const clone = texture.clone();
  clone.wrapS = THREE.RepeatWrapping;
  clone.wrapT = THREE.RepeatWrapping;
  clone.repeat.set(repeatX, repeatY);
  clone.anisotropy = anisotropy;
  if (rotation !== 0) {
    clone.center.set(0.5, 0.5);
    clone.rotation = rotation;
  }
  clone.needsUpdate = true;
  return clone;
}
