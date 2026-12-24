# Performance report

- Typecheck: pass (tsc --noEmit).
- Lint: pass (eslint, 0 errors).
- Tests: 45 passed (vitest).
- Build: pass (next build, static pages 13/13).
- Audio payload: ~186 KB total for three greetings (mp3, 22 kHz mono).
- 3D asset: procedural, no GLB payload. Future GLB replacement should target 10-25 MB.
- Quality tiers: low/medium/high/ultra in `lib/three/quality.ts`.
