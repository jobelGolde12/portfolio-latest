/**
 * Generates public/og-default.png (1200×630) — the Open Graph card used by
 * lib/seo.ts. Renders the HIFI brand (Void Black canvas, Lemon Signal as the
 * only chromatic accent, Paper White typography, 1px white-at-20% hairlines)
 * via sharp's SVG renderer.
 *
 * The brand fonts live in `fonts/`; a local fontconfig file points librsvg at
 * that folder so the card is drawn in Space Grotesk and Space Mono without
 * touching the system font configuration.
 *
 * Usage: npm run generate:og
 */
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { existsSync } from 'node:fs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// Point fontconfig at the repository fonts before sharp's native binding
// initialises — sharp is imported dynamically for exactly this reason.
const fontConfig = join(root, 'scripts', 'fontconfig.xml');
if (existsSync(fontConfig)) {
  process.env.FONTCONFIG_FILE = fontConfig;
}

const { default: sharp } = await import('sharp');

const W = 1200;
const H = 630;

// Brand tokens (mirrors app/globals.css)
const VOID = '#000000';
const LEMON = '#f2ff66';
const PAPER = '#ffffff';
const MIST = '#b2b2b2';
const ASH = '#808080';
const HAIRLINE = '#333333';

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${VOID}"/>

  <!-- Hairline frame — 1px white at 20% -->
  <rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="${HAIRLINE}" stroke-width="1"/>

  <!-- Scan lines: the signal crossing the wire -->
  <g stroke="${PAPER}" stroke-width="1" opacity="0.18">
    <line x1="760" y1="150" x2="1080" y2="150"/>
    <line x1="900" y1="214" x2="1160" y2="214"/>
    <line x1="820" y1="470" x2="1120" y2="470"/>
    <line x1="980" y1="534" x2="1160" y2="534"/>
  </g>
  <g stroke="${LEMON}" stroke-width="1" opacity="0.5">
    <line x1="880" y1="182" x2="1040" y2="182"/>
  </g>

  <!-- Eyebrow label -->
  <text x="104" y="168" font-family="'Space Mono','Courier New',monospace" font-size="20" letter-spacing="5" fill="${ASH}">SOFTWARE ENGINEER · FULL-STACK</text>

  <!-- Name — the dominant typographic object. Lemon on the first word. -->
  <text x="98" y="320" xml:space="preserve" font-family="'Space Grotesk','Helvetica Neue',Helvetica,Arial,sans-serif" font-weight="400" font-size="118" letter-spacing="-4">
    <tspan fill="${LEMON}">Jobel</tspan><tspan fill="${PAPER}"> Golde.</tspan>
  </text>

  <!-- Value line -->
  <text x="104" y="392" font-family="'Space Grotesk','Helvetica Neue',Helvetica,Arial,sans-serif" font-weight="400" font-size="34" fill="${MIST}">Systems that stay boring under load.</text>

  <!-- Accent rule — the Lemon Signal underline -->
  <rect x="104" y="428" width="80" height="4" fill="${LEMON}"/>

  <!-- Stack line -->
  <text x="104" y="516" font-family="'Space Mono','Courier New',monospace" font-size="22" fill="${ASH}">Laravel · Vue.js · React · Next.js · TypeScript</text>

  <!-- Status dot + location, bottom-right -->
  <circle cx="${W - 234}" cy="510" r="5" fill="${LEMON}"/>
  <text x="${W - 214}" y="516" font-family="'Space Mono','Courier New',monospace" font-size="22" fill="${ASH}">Sorsogon, PH</text>
</svg>
`;

const out = join(root, 'public', 'og-default.png');
await sharp(Buffer.from(svg)).png().toFile(out);
const meta = await sharp(out).metadata();
console.log(`Generated ${out} (${meta.width}x${meta.height})`);
