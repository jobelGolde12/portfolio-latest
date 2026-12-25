# Ultra-Realistic 3D Portfolio — Implementation Plan

**Branch:** `feature/digital-human-avatar` (the earlier `feature/ultra-realistic-3d-portfolio`
branch is its direct ancestor and holds the first pass.)
**Scope:** Upgrade the existing interactive 3D homepage (`components/three/*`) to a cinematic,
physically based dark studio while preserving all portfolio features and the existing identity.

---

## 0. Status of this plan (read this first)

The first pass on `feature/ultra-realistic-3d-portfolio` built the architecture described below
(quality tiers, procedural PBR textures, 5-light rig, post-processing, office rebuild, idle
animation). The `feature/digital-human-avatar` branch then added greeting audio and a head/mouth
refinement pass.

A render audit of the current build shows that the architecture is sound but **the image does not
yet meet the realism target**. The checkboxes in §14 that were ticked describe code that exists,
not a result that was visually verified. The findings below come from headless renders of the
current build at 1280×800, 1920×1080 and 390×844 (screenshots captured with
`node scripts/shot.mjs <url> <out.png> <w> <h> <wait> <tier>`).

### Verified current state

| Area | What is actually there | What it looks like in a render |
| --- | --- | --- |
| Canvas | ACES tone mapping, DPR cap 2, `PCFShadowMap` | Works; shadow type is hard-edged PCF, not the intended soft map |
| Camera | FOV 32, dead-front, height 1.42, target y 1.02 | Looks down at the desk; desk fills the lower half; character small in frame |
| Office | Room shell, 28 slat instanced wall, window, framed print, rug | Left half of frame is an unlit black void; slat wall reads as a flat stripe pattern |
| Desk | 1.86 × 0.72 m slab, clearcoat 0.2, warm wood map | Strong glossy orange sheen; reads as varnished plastic, not wood |
| Laptop | Base + instanced keys + lid, screen faces the character | Lid reads as a tall dark wall that hides both hands and the whole lower torso |
| Character | Lathe torso, capsule limbs, 2-bone IK, procedural head | Doll silhouette: balloon shoulders, no visible neck, tube arms, no wrist |
| Face | Primitive brows/glasses/lips/teeth on a shaped sphere | White tooth rings visible through closed lips; bright metallic glasses rings read as eye outlines; drawn-on brows |
| Hair | Sphere cap + 700 instanced cones | Smooth helmet with a long flat top; a few strands stick out like a comb |
| Hands | 3-segment fingers + nails | Reach the trackpad/palm rest, never the keyboard, so "typing" happens on the palm rest |
| Lighting | Key spot + fill + rim + window + lamp + screen point | Face has an orange/dark patch split; background has no separation on the left |
| Post-processing | Bloom + Bokeh + grade + OutputPass on medium+ | Not visible at `low` tier (expected); needs visual check at `high` |

### Prioritised defect list

1. `Head.tsx`: teeth tori render in front of the lips when the mouth is closed.
2. `Head.tsx`: glasses rims are a bright metal that reads as a drawn eye outline.
3. `Character.tsx`: shoulder sphere is wider than the hips and merges with the arms, removing
   the neck and the shoulder slope.
4. `Character.tsx`: suit colour + env intensity make the jacket read bright blue, not dark navy.
5. `Character.tsx`: typing wrist targets sit on the palm rest, not the keycaps.
6. `CameraRig.tsx` / `SceneCanvas.tsx`: dead-front, high, wide framing; the laptop lid blocks the
   hero area. No 3/4 view means no depth and no screen spill visible.
7. `Desk.tsx` / `materials.ts`: desk clearcoat too high, wood tint too warm.
8. `Room.tsx` (lighting in `Scene.tsx`): left wall is unlit; no bounce fill.
9. `headGeometry.ts`: hair cap too tall and too smooth at the hairline.

Only after this list is fixed does the scene earn the "realistic" label.

---

## 1. Current implementation analysis

| Area | Current state |
| --- | --- |
| Framework | Next.js 16.2.1 (App Router), React 19, TypeScript strict |
| 3D stack | `three` 0.188, `@react-three/fiber` 9.8, `@react-three/drei` 10.7 |
| Scene entry | `app/page.tsx` → `components/three/Experience.tsx` (client, dynamic `SceneCanvas`) |
| Canvas | `SceneCanvas.tsx`: shadows, DPR `[1, 2]` capped by tier, ACES tone mapping, FOV 32 |
| Scene | `Scene.tsx`: ambient, hemi, key spot, fill, rim, window, `Environment` + 5 `Lightformer`s, `ContactShadows`, fog |
| Office | `Office.tsx` → `Room`, `Chair`, `Desk`, `Laptop`, `Props` |
| Character | `CharacterRoot.tsx` → procedural `Character.tsx` + `Head.tsx` + `Hand.tsx`, or an optional external GLB via `NEXT_PUBLIC_CHARACTER_MODEL_URL` |
| Animation | `useFrame` loops reading `lib/character/channel.ts`, driven by `lib/character/store.tsx` (`idle/typing/talking/thinking/greeting/listening`) |
| Speech | `lib/character/speech.ts` (Web Speech API + audio clips), captions in `SpeechBubble.tsx`, `SubtitleBar.tsx` |
| UI | `Hud.tsx`, `InteractionPanel.tsx`, `WelcomePrompt.tsx`, `LoadingScreen.tsx`, `FallbackPanel.tsx`, `SceneErrorBoundary.tsx` |
| Camera | `CameraRig.tsx`: drei `OrbitControls`, damped, constrained, intro dolly |
| Post-processing | `PostFx.tsx`: bloom → bokeh → grade → OutputPass |
| Assets | No GLTF/GLB in use, no image textures. All textures are generated in code and cached |

---

## 2. Visual problems (from the render audit)

- Character reads as a doll, not a person: shoulders, neck, arms and hair are the main causes.
- Face has two hard artifacts (teeth through lips, metallic glasses rings) that break believability
  at the exact point the viewer looks first.
- Composition puts the desk and laptop lid in front of the character instead of behind him.
- Materials are over-glossy (desk) and over-warm (wood tint) relative to a premium dark studio.
- Room lighting has a dead zone on the left; nothing separates the character from the wall on that
  side.

---

## 3. Realism strategy (this pass)

Principle: fix silhouette and physical contact first, artifacts second, then composition, then
material response. No new effects until the geometry and light read correctly.

- Keep the procedural avatar (identity, no asset weight, existing animation rig intact).
- Keep procedural textures; no remote assets, no new dependencies.
- Every change must be verifiable in a render, not only in code.

---

## 4. Model strategy

- **Shoulders / neck:** replace the single wide shoulder sphere with a narrower trapezius mass
  plus two deltoid caps, so the neck, shoulder slope and arm socket read as separate forms.
- **Arms:** slimmer upper-arm and forearm capsules, visible shirt cuff at the wrist.
- **Hands:** typing targets on the keycaps; idle targets on the palm rest; the wrist stays in
  contact with the desk plane.
- **Face:** remove geometry artifacts (teeth depth and visibility, glasses rims, brow volume).
  Keep the existing skull shaping; the jaw and brow are acceptable.
- **Hair:** lower cap height, softer hairline lift, shorter and finer strands so the silhouette
  is irregular without a comb effect.

## 5. Materials strategy

- Suit: darker base, lower `envMapIntensity` so it stays navy in shadow; keep wool normal map.
- Desk: clearcoat 0.2 → 0.06, roughness up, neutral tint so the grain shows instead of varnish.
- Glasses: low metalness, higher roughness (thin black acetate, not chrome).
- Teeth: warm off-white, matte enough to avoid blowing out under the key light.
- Everything else keeps its existing PBR setup.

## 6. Lighting strategy

- Keep the five-role rig (key, fill, rim, practical, screen).
- Lift the left dead zone with a low bounce light so the side wall reads as a surface.
- Keep warm/cool contrast; keep skin neutral.

## 7. Environment strategy

- Keep the procedural `Environment` lightformers for reflections.
- Independently check the slat wall scale so the stripes read as slats, not bands.

## 8. Camera strategy

- FOV 30 (less distortion).
- Default 3/4 view from the character's left front, so the face, hands and laptop are all visible
  and the laptop lid no longer covers the hero area.
- Slightly higher eye line so the desktop reads as a plane without dominating the frame.
- Keep damped orbit, constrained angles and distance; mobile uses a closer, higher composition.

## 9. Post-processing strategy

- Unchanged stack (bloom → bokeh → grade → OutputPass); verify at `high` and `medium` that the
  image is not over-filtered and that the DoF keeps the face sharp.

## 10. Animation strategy

- Unchanged: breathing, randomized blinks (normal/long/double), micro-saccades, idle glance at the
  laptop, typing fingers, speech mouth sync.

## 11. Performance strategy

- Unchanged: four tiers, DPR caps, instancing, cached textures, disposal on unmount.

## 12. Responsive strategy

- Recompose (not crop) for narrow screens: higher camera, target on upper body, UI docked low.
- Verify the UI never covers the face at 390×844.

## 13. Fallback strategy

- Unchanged: WebGL probe, error boundary, text fallback, reduced motion.

---

## 13b. Follow-up pass (model slot, performance, props)

### External character slot

- `CharacterRoot.tsx` picks the character: procedural by default, GLB when
  `NEXT_PUBLIC_CHARACTER_MODEL_URL` is set. The URL is read from the environment
  and not probed, so a missing asset costs no 404 and no console error.
- `CharacterModel.tsx` loads and clones the GLB with `SkeletonUtils`, fits it to
  the seated height (1.3 m, feet on the floor, centred on the desk), enables
  shadows, sets `envMapIntensity`, plays the `idle` clip when one exists, and
  drives morph targets every frame: mouth from the speech envelope, randomized
  blinks, brow lift on greeting, relaxed smile.
- A small error boundary falls back to the procedural character if the file
  fails, so a bad asset never blanks the page.
- `docs/avatar/asset-pipeline.md` now states the contract: metres, Y up, facing
  +Z, bone names, morph target aliases, clip rules, material names, texture
  colour spaces and budgets.
- The loader path was tested with a throwaway morph-target GLB
  (`scripts/make-test-character.mjs`): the asset rendered on the floor, cast
  shadows, and the greeting state ran. The fixture is not committed.

### Performance

- `?quality=low|medium|high|ultra` forces a tier for review.
- `?perf=1` shows frame rate, frame time, draw calls and triangles.
- `?quality` sets a manual choice, which disables the automatic guard.
- `AdaptiveQuality.tsx`: after a 5 s warm-up, three one-second windows under
  28 fps step the tier down (max two steps, never up). The choice persists as an
  automatic adjustment; a manual choice is never overridden.
- Depth of field now runs on `ultra` only: `BokehPass` renders a second depth
  pass of the whole scene and roughly doubles draw calls (measured 497 → 829).
  Bloom strength and threshold were lowered so emissives do not haze the image.

Measured on an Intel HD 620 through ANGLE/Vulkan at 1280×800 (headless):

| Tier | Draw calls | Triangles |
| --- | --- | --- |
| low | 494 | 331k |
| medium | 497 | 362k |
| high | 497 | 395k |
| ultra | 829 | 740k |

Frame-rate readings in this headless setup swung between 4 and 34 fps for the
same tier, so they are not used as a pass/fail gate. Draw calls and triangles are
stable and were used for the DoF decision above.

### Props and chair

- Chair: separate headrest with a support column and a real gap, curved lower
  backrest with lumbar pad, vertical seams, front seat lip, armrest hinge, pad
  stitching.
- Lamp: fabric shade with a normal map, warm inner reflector, bottom rim, cable
  to the desk edge, warmer and less blown-out glow.
- Laptop: thinner lid, hinge end caps, bright lid edge line.
- Plant: non-uniform leaf width and length, mound of soil, small stones on top.

## 14. Implementation checklist (this pass)

- [ ] Record audit + plan (this file), add a repeatable screenshot helper
- [ ] Fix face artifacts (teeth, glasses, brows)
- [ ] Fix character silhouette (shoulders, neck, arms, suit tone)
- [ ] Fix hand placement (idle on palm rest, typing on keycaps)
- [ ] Fix hair silhouette
- [ ] Recompose the default camera (3/4 view, FOV 30, framing)
- [ ] Fix desk material gloss/tint and left-side lighting dead zone
- [x] Verify post-processing tiers
- [x] Verify responsive composition
- [x] External character model slot, loader, fallback and asset contract
- [x] Performance readout (`?perf=1`), tier override and frame-rate guard
- [x] Chair, lamp, laptop and plant detail pass

## 15. Testing checklist (this pass)

- [ ] `npm run lint`
- [ ] `npm run typecheck`
- [ ] `npm run build`
- [ ] `npm test`
- [x] Render check: 1280×800 `low`, 900×560 `medium`, 390×844 mobile
- [x] External model render check with a test GLB
- [x] Console clean apart from the known R3F `THREE.Clock` deprecation warning
- [x] `?perf=1` shows frame rate, draw calls and triangles; `?quality=` forces a tier
- [ ] Render check at 1920×1080 and `high`/`ultra` on a real GPU (headless could
      not screenshot `high` in reasonable time)
- [ ] Orbit/zoom constraint check by hand
- [ ] Automatic tier step-down observed on a genuinely slow device

## 16. Previous pass (for reference)

The first pass produced: quality tiers with auto-detection and persistence, the procedural PBR
texture library, the five-light rig with `Environment` lightformers, the rebuilt office (room,
slat wall, window, ceiling, floor, rug, desk, laptop, props, lamp, plant, chair), character
materials/eyes/hair/clothing work, camera constraints, and the post-processing stack. Those parts
stay; this pass corrects what they render.
