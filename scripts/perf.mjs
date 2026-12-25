// Dev-only frame-rate probe.
// Usage: node scripts/perf.mjs <url> <width> <height> <tier> [seconds]
import { chromium } from '@playwright/test';

const [url, w, h, tier = 'high', seconds = '8'] = process.argv.slice(2);

const browser = await chromium.launch({
  args: [
    '--ignore-gpu-blocklist',
    '--enable-gpu-rasterization',
    '--use-angle=vulkan',
    '--enable-features=Vulkan',
  ],
});
const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) } });

await page.addInitScript((t) => window.localStorage.setItem('portfolio-quality-tier', t), tier);
await page.goto(url, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(4000);

const info = await page.evaluate(() => {
  const canvas = document.querySelector('canvas');
  const gl = canvas?.getContext('webgl2') || canvas?.getContext('webgl');
  if (!gl) return { renderer: 'no webgl' };
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return {
    renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    dpr: window.devicePixelRatio,
    size: canvas ? `${canvas.width}x${canvas.height}` : 'none',
  };
});

const frames = await page.evaluate(
  (duration) =>
    new Promise((resolve) => {
      const samples = [];
      let last = performance.now();
      const start = last;
      const tick = (now) => {
        samples.push(now - last);
        last = now;
        if (now - start < duration * 1000) requestAnimationFrame(tick);
        else resolve(samples);
      };
      requestAnimationFrame(tick);
    }),
  Number(seconds),
);

const sorted = [...frames].sort((a, b) => a - b);
const avg = frames.reduce((sum, v) => sum + v, 0) / frames.length;
const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? 0;
console.log(
  JSON.stringify(
    {
      tier,
      viewport: `${w}x${h}`,
      ...info,
      frames: frames.length,
      avgFps: Number((1000 / avg).toFixed(1)),
      p95FrameMs: Number(p95.toFixed(1)),
      worstFrameMs: Number((sorted[sorted.length - 1] ?? 0).toFixed(1)),
    },
    null,
    2,
  ),
);

await browser.close();
