/**
 * Generates the monochrome brand assets the HIFI (dark) theme needs.
 *
 * The source files are opaque PNGs on a white background, which render as
 * white rectangles on a black canvas. This script derives two things from
 * them without touching the originals:
 *
 *   public/jobel-mark-mask.png  alpha mask of the JG mark — used through
 *                                CSS `mask-image` so the mark can be painted
 *                                in Paper White or Lemon Signal.
 *   app/icon.png                black tile, white mark, lemon accent.
 *   app/apple-icon.png          same tile for iOS.
 *
 * Usage: npm run generate:brand
 */
import sharp from 'sharp';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = (p) => join(root, 'public', p);
const app = (p) => join(root, 'app', p);

const LEMON = [242, 255, 102];
const PAPER = [255, 255, 255];
const VOID = [0, 0, 0];

/** How opaque a pixel is: white background fades out, the mark stays solid. */
function alphaFor(r, g, b) {
  const darkness = 255 - Math.min(r, g, b);
  return Math.round(255 * Math.min(1, darkness / 80));
}

/** The mark's single blue accent is remapped to Lemon Signal. */
function isAccent(r, g, b) {
  return b > r + 20 && b > g + 10 && b > 120;
}

async function toRgba(input) {
  const { data, info } = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.alloc(info.width * info.height * 4);

  for (let i = 0; i < info.width * info.height; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];

    out[i * 4] = 255;
    out[i * 4 + 1] = 255;
    out[i * 4 + 2] = 255;
    out[i * 4 + 3] = alphaFor(r, g, b);
  }

  return { data: out, info };
}

async function writeMask(src, dest) {
  if (!existsSync(src)) {
    console.log(`· skip ${dest} (missing ${src})`);
    return;
  }

  const { data, info } = await toRgba(src);

  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(dest);

  console.log(`✓ ${dest} (${info.width}x${info.height} alpha mask)`);
}

async function writeIcon(src, dest) {
  if (!existsSync(src)) {
    console.log(`· skip ${dest} (missing ${src})`);
    return;
  }

  const { data, info } = await sharp(src)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.alloc(info.width * info.height * 4);

  for (let i = 0; i < info.width * info.height; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const alpha = alphaFor(r, g, b);
    const [cr, cg, cb] = isAccent(r, g, b) ? LEMON : PAPER;

    out[i * 4] = cr;
    out[i * 4 + 1] = cg;
    out[i * 4 + 2] = cb;
    out[i * 4 + 3] = alpha;
  }

  // Composite the artwork over a Void Black tile.
  const tile = await sharp({
    create: {
      width: info.width,
      height: info.height,
      channels: 4,
      background: { r: VOID[0], g: VOID[1], b: VOID[2], alpha: 1 },
    },
  })
    .composite([{ input: out, raw: { width: info.width, height: info.height, channels: 4 } }])
    .png({ compressionLevel: 9 })
    .toBuffer();

  await sharp(tile).toFile(dest);

  console.log(`✓ ${dest} (${info.width}x${info.height}, black tile)`);
}

await writeMask(pub('jobel-mark.png'), pub('jobel-mark-mask.png'));
await writeIcon(pub('jobel_logo.png'), app('icon.png'));
await writeIcon(pub('jobel_logo.png'), app('apple-icon.png'));

console.log('Done.');
