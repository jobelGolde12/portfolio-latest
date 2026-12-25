// Dev-only visual check helper: renders the 3D stage at a given viewport.
// Usage: node scripts/shot.mjs <url> <out.png> <width> <height> [waitMs] [tier]
import { chromium } from '@playwright/test';

const [url, out, w, h, waitMs = '6000', tier] = process.argv.slice(2);

const browser = await chromium.launch({
  args: [
    '--enable-unsafe-swiftshader',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--ignore-gpu-blocklist',
  ],
});
const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) }, deviceScaleFactor: 1 });

const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`);
});
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

if (tier) {
  await page.addInitScript((t) => window.localStorage.setItem('portfolio-quality-tier', t), tier);
}
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(Number(waitMs));
await page.screenshot({ path: out, timeout: 120000, animations: 'disabled' });
console.log(JSON.stringify({ out, errors: errors.slice(0, 12) }, null, 2));
await browser.close();
