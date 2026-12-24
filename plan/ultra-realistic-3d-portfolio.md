# Ultra-Realistic 3D Portfolio — Implementation Plan

**Branch:** `feature/ultra-realistic-3d-portfolio`
**Scope:** Upgrade the existing interactive 3D homepage (`components/three/*`) to a cinematic,
physically based dark studio while preserving all portfolio features and the existing identity.

---

## 1. Current implementation analysis

| Area | Current state |
| --- | --- |
| Framework | Next.js 16.2.1 (App Router), React 19, TypeScript strict |
| 3D stack | `three` 0.188, `@react-three/fiber` 9.8, `@react-three/drei` 10.7 |
| Scene entry | `app/page.tsx` → `components/three/Experience.tsx` (client, dynamic `SceneCanvas`) |
| Canvas | `SceneCanvas.tsx`: shadows, DPR `[1, 1.8]`, ACES tone mapping, PCFSoft shadows, FOV 35 |
| Scene | `Scene.tsx`: procedural lights (ambient, hemi, key directional, fill, rim, point, spot), `Environment` + 3 `Lightformer`s, `ContactShadows`, fog |
| Office | `Office.tsx`: floor, rug, back wall + 13 slats, side wall + window blinds, framed print, desk + 2 legs, laptop, notebook, pen, mug, plant, office chair. Pure primitives, two canvas wood textures |
| Character | `Character.tsx` + `Head.tsx` + `Hand.tsx` + `lib/character/headGeometry.ts`: fully procedural seated avatar. Lathe torso, capsule limbs, 2-bone arm IK, shaped-sphere head, instanced hair strands, sphere eyes, eyelids, 3-part fingers |
| Animation | `useFrame` loops driven by `lib/character/channel.ts` (`characterMotion`) and `lib/character/store.tsx` state machine (`idle/typing/talking/thinking/greeting`). Blink, breathing, head gaze, mouth, two-bone arm IK, typing fingers |
| Speech | `lib/character/speech.ts`: Web Speech API + muted fallback timer; captions in `SpeechBubble.tsx`; persona data in `lib/character/persona.ts` |
| UI | `Hud.tsx` (title, status, sound/motion toggles), `InteractionPanel.tsx` (5 topics + typing), `LoadingScreen.tsx` (synthetic progress), `FallbackPanel.tsx` (WebGL/error text version), `SceneErrorBoundary.tsx` |
| Camera | `CameraRig.tsx`: drei `OrbitControls`, damped, constrained angles/distance, intro zoom, state-based distance |
| Post-processing | None |
| Assets | No GLTF/GLB, no image textures, no audio files. Everything is generated in code. `public/` holds only portfolio images, OG image, résumé |
| Existing tests | vitest unit tests (UI/proxy only), Playwright smoke tests (stale legacy homepage assertions). No tests import `components/three` |

### Existing defects found during analysis

1. **Laptop/character spatial mismatch.** The desk is at `z = 0.82`; the laptop sits at
   `z = 1.29` (partly beyond the desk edge at `1.21`) while the hands rest at `z ≈ 0.27–0.41`.
   The character does not actually reach the laptop.
2. **Laptop screen faces away.** The screen plane's normal points up/`+z` (toward the viewer),
   not toward the character. The lid also tilts toward the character instead of away.
3. **All-geometry primitive look.** No normal/roughness maps, no bevels on flat boxes,
   uniform roughness, plastic-looking skin, flat-coloured hair shell, sphere eyes with a
   painted iris disc.
4. **No post-processing / depth separation.** Flat dark background, hard separation only
   from a single rim light, no DoF, no bloom on emissives, no AO besides contact shadows.
5. **Lighting is a stack of generic lights.** No clear key/fill/rim/practical hierarchy,
   low-resolution single shadow map, no practical lamp source.
6. **Performance is fixed.** Same shadow map, DPR and geometry count on every device.
7. **UI covers the lower scene on small screens** and the loading screen is generic.
8. **Hands have no fingernails**, character has no idle "looks at laptop" behaviour, no
   gaze micro-saccades.

---

## 2. Visual problems to solve

- Looks like a stylised CG demo, not a real room: flat materials, sharp edges, no micro detail.
- Character reads as a mannequin: plastic skin, helmet hair, toy eyes, missing nails,
  uniformly smooth clothing.
- Objects do not feel grounded: no dense soft contact shadows + AO, no bevel highlights.
- Composition is generic; no clear hero hierarchy (face → upper body → laptop → desk → room).
- Dark areas lack depth and detail; background has no material/light variation.
- Screen light barely affects face/hands/desk.

---

## 3. Realism strategy

Principles: better proportions, bevels everywhere, PBR maps with subtle imperfections,
cinematic 5-light rig, restrained post-processing, believable idle motion, adaptive quality.

No "more effects for the sake of effects". Every change must serve one of:
silhouette, material response, light behaviour, or physical grounding.

### Key decisions

- **Keep the procedural avatar architecture.** It is the existing character, already carries
  Jobel's identity (medium-brown skin, short dense black hair, navy suit, white shirt, dark
  tie), and avoids network/asset weight. Upgrade geometry, materials, and animation instead
  of swapping in a generic stock avatar.
- **Generate all textures procedurally** (canvas / `DataTexture` with seeded noise). No extra
  network requests, no license risk, full control over UV repeat and resolution.
- **Use Three.js built-in post-processing passes** (`three/examples/jsm/postprocessing`) instead
  of adding new npm dependencies. No extra package needed for the benefit we need.
- **Shared palettes and material factories** so every surface is differentiated and consistent.

---

## 4. Model strategy

### Character geometry
- Head (`lib/character/headGeometry.ts`): refine skull shaping (stronger jawline, temple
  inset, cheekbone, chin projection), keep subtle asymmetry, higher segment count gated by
  quality. Hair: higher-resolution shell + density-scaled instanced strands (quality tiers)
  + a few layered fringe clumps for a natural hairline, no smooth helmet.
- Eyes: layered anatomy — sclera sphere with subtle off-white, procedural iris `DataTexture`
  (radial fibres, limbal ring), pupil, transparent wet cornea shell with low roughness and
  clearcoat, upper/lower lid rims, lash-line, subtle catchlight.
- Hands: add nails, knuckle masses, slight finger proportion fix, relaxed natural curl.
- Clothing: add lapel/seam/placket geometry, jacket buttons with metallic rim, shirt collar
  and cuffs with seams, pocket square fold, subtle cloth fold volumes near elbows/waist.

### Furniture & props
- Desk: rounded/bevelled top (thicker slab), under-frame apron, beveled metal trestle legs,
  cable tray detail. Correct desk position so the character reaches the laptop.
- Laptop: rebuilt orientation (hinge on the far edge, screen facing the character), bevelled
  aluminium base/lid, instanced keycaps, trackpad, hinge barrel, glass screen with emissive
  procedural code-editor UI texture + subtle flicker, screen point light in front of display.
- Props: ceramic mug with handle + inner coffee, notebook with page thickness + pen, phone
  (glass + aluminium), wireless mouse, desk lamp (warm practical light + emissive bulb),
  small plant (leaf-blade geometry, instanced, varied colour/orientation, subtle sway),
  framed wall art with frame, mat, print, glass and wall shadow gap, acoustic wood slat wall
  with backing/shadow gaps, side window with mullions and blinds, ceiling with recessed
  strip, rug with fabric texture, chair with leather seat/back and metal base.
- Bevels: `RoundedBox` for all box-like furniture and props; cylinders with enough segments.

---

## 5. Materials strategy

- Every surface uses `MeshStandardMaterial` or `MeshPhysicalMaterial` with distinct
  roughness/metalness/normal/roughness maps.
- **Procedural texture library** (`lib/three/textures.ts`): seeded value-noise/fbm →
  - wood (map + roughness + normal) for desk and floor planks
  - wool/twill fabric (normal + roughness) for suit
  - cotton/linen weave (normal + roughness) for shirt, rug
  - skin micro pore/roughness variation (very subtle normal + roughness map)
  - plaster/acoustic wall (roughness + normal)
  - procedural iris colour map, laptop screen emissive UI map, wall-art print map
  - leather grain for chair
- **Skin:** `MeshPhysicalMaterial` — base `#b07d5b`-family tone matched to existing palette,
  roughness ~0.58 modulated by map, micro normal, low clearcoat (skin oil), warm sheen for
  soft light scatter (WebGL-friendly stand-in for subsurface scattering; no transmission pass
  on the body). Separate lip material (slightly glossier, redder).
- **Fabric:** high roughness for shirt (~0.85), medium wool roughness for jacket (~0.78) with
  sheen + normal map; metal buttons low roughness/metalness; tie silk-like medium-low
  roughness; leather chair medium roughness with normal grain.
- **Wood:** satin clearcoat on desk, roughness ~0.48 with map, subtle roughness variation;
  floor darker and semi-matte with plank normal map.
- **Metal:** aluminium laptop base/lid (`metalness 0.9`, `roughness 0.32`), dark powder-coated
  steel legs (`metalness 0.5`, `roughness 0.48`), chrome accents.
- **Glass:** screen and picture-frame glass use `MeshPhysicalMaterial` with low roughness,
  clearcoat, subtle transparency/reflection (`envMapIntensity`), no fake flat transparency.
- **Imperfections:** seeded per-instance variation, uneven roughness maps, tiny scratches in
  wood normal, small random rotations/offsets on props, slightly off-axis slats, subtle
  alignment offsets on frame/art/lamp. Kept subtle.

---

## 6. Lighting strategy

Five-role cinematic rig in `Scene.tsx`:

| Role | Type | Colour | Purpose |
| --- | --- | --- | --- |
| Key | Spot/directional from front-left-above, soft shadow | warm neutral `#ffe9d2` | models face and desk, main soft shadow |
| Fill | Low directional from camera-right | cool `#c7d6ee` | keeps facial shadows readable |
| Rim | Directional from behind/right | cool `#a9c4ff` | separates character from dark wall |
| Practical | Desk lamp point light + emissive shade | warm `#ffb677` | warm pool on desk/back wall |
| Screen | Laptop point/emissive light | cool `#8fb4ff` | subtle glow on face, hands, desk |
| Ambient | `Environment` with Lightformers + low hemisphere/ambient | mixed | soft GI feel, reflections |

- Warm/cool contrast restrained; skin kept natural.
- Shadow map: single soft key shadow, resolution by quality (ultra 2048 → low 512), PCFSoft,
  tuned bias/normalBias to avoid acne and peter-panning; office props cast/receive shadows.
- `ContactShadows` under desk/chair/character/plant, resolution by quality.
- AO perception: contact shadows + post-process pass if available (see §9) + darker crevice
  materials; AO kept light.
- Tone mapping: ACES Filmic via `OutputPass` when post-processing is on, direct otherwise.
  Exposure tuned so dark areas stay readable.

---

## 7. Environment strategy

- Procedural HDR-like `Environment` (drei `Lightformer`s, resolution by quality) for
  reflections on aluminium, glass, clearcoat and skin. No remote HDRI downloads.
- Dark architectural room: back acoustic slat wall with backing panel and shadow gaps,
  side wall with framed window (cool emissive panes + mullions + blinds), side wall with
  framed artwork, ceiling plane with recessed warm strip, dark wood plank floor, rug.
- Depth layering: wall → slats/frame/window → desk → props → character → laptop; background
  stays darker than the character.
- Optional ultra-only subtle fog (already present, retuned) for depth; no heavy volumetrics.

---

## 8. Camera strategy

- Perspective camera, FOV ~32° (less distortion, more architectural/product feel).
- Hero framing: face and upper body centered, laptop and desk visible, room readable.
- `OrbitControls`: damping, limited azimuth/polar/distance, no pan, no clipping; smooth intro
  dolly from a slightly wider position; target shifts subtly with state (typing → laptop) and
  aspect (mobile lifts composition to leave room for UI).
- Focus point for DoF: character face/upper body.

---

## 9. Post-processing strategy

Custom `components/three/effects/PostFx.tsx` built with `three/examples/jsm/postprocessing`
(no new dependency), active on ultra/high/medium:

1. `RenderPass` (HalfFloat, MSAA samples by quality)
2. `UnrealBloomPass` — very low strength, high threshold (emissives/specular only)
3. `BokehPass` (subtle DoF; focus tracked to face each frame; ultra/high only)
4. Custom `ShaderPass` — gentle vignette + fine film grain, tiny contrast/saturation trim
5. `OutputPass` — ACES Filmic tone mapping + sRGB conversion

Low tier renders directly with R3F (no composer). On quality change, composer remounts.
Everything is disposed on unmount.

---

## 10. Animation strategy

- **Breathing:** chest scale/rotation + shoulder lift, slow, nearly imperceptible.
- **Blinking:** randomized 2.2–5.5 s intervals, occasional longer blink and double blink,
  smooth close/open curves.
- **Gaze:** pointer gaze blended with micro-saccades (random small eye/head targets every
  1.5–4 s), occasional glance toward laptop then back.
- **Idle laptop interaction:** at random intervals, the character looks down at the laptop,
  does brief subtle typing hand motion, returns to idle (works even when the UI state is idle).
- **Posture micro-shifts:** slow spine sway, tiny head tilt/roll.
- **Hands:** per-finger idle micro-motion, typing presses on keys, wrist micro-movement.
- **Speech:** existing Web Speech pipeline preserved; mouth amplitude layered with jaw/head
  micro-motion; blinking continues during speech; eyebrows rise subtly on speech/greeting.
- **Expressions:** neutral/warm default, slight smile on greeting, attentive/listening tilt.
- **Plant:** subtle leaf sway (instanced matrix update), disabled with reduced motion/off tier.
- **Camera intro:** short dolly settle after loading.

---

## 11. Performance strategy

- Quality tiers (`lib/three/quality.ts`): **ultra / high / medium / low**, auto-detected from
  device memory, core count, pointer type and viewport; user can cycle in HUD; persisted in
  `localStorage`.
- Per-tier controls: DPR cap, shadow map size, contact shadow resolution, MSAA samples,
  environment resolution, hair strand count, DoF on/off, bloom strength, geometry segments,
  leaf count, post-processing on/off, anisotropy.
- Limit `devicePixelRatio` (max 2 ultra, lower on mobile).
- Instancing for hair strands, keycaps, wall slats, plant leaves.
- Procedural textures generated once and cached (module-level) at modest sizes (256–512).
- Frustum culling default; disposal of composer/passes on unmount; no per-frame allocations
  in hot loops (reuse vector/quaternion temporaries).
- Target: 60 FPS desktop where hardware permits; 30–60 FPS mobile.

---

## 12. Responsive strategy

- Camera distance adapts to aspect ratio; mobile composition frames upper body + laptop with
  room to breathe, UI docks to bottom and header stays compact.
- UI: smaller paddings and horizontal-scroll interaction chips on narrow screens, speech
  bubble max-height, no HUD element overlapping the face.
- Touch orbit via `touch-none` canvas retained; pinch zoom within constraints.
- Reduce expensive effects on coarse-pointer devices via auto tier selection (medium/low).

---

## 13. Fallback strategy

- Keep `supportsWebGL` check, `SceneErrorBoundary`, and `FallbackPanel` text portfolio.
- Keep `prefers-reduced-motion` and HUD motion toggle → near-static idle, no post-processing
  motion gimmicks, intro dolly disabled.
- `Suspense` fallback stays null; loading screen covers scene boot.
- If post-processing setup fails at runtime, fall back to direct rendering (try/catch around
  composer creation, or a small error state).

---

## 14. Implementation checklist

- [x] Plan committed on a feature branch
- [x] Quality tiers store + auto detection + persistence
- [x] Procedural PBR texture library (wood, floor, fabric, wool, skin, wall, leather, iris, screen, art)
- [x] Shared material helpers + updated palette
- [x] Scene lighting rig, environment, fog, tone mapping/exposure
- [x] Office: room shell, acoustic slat wall, window, ceiling, floor planks, rug
- [x] Office: desk, laptop rebuild, desk props, lamp, plant, wall art, chair
- [x] Character: skin/lip materials, eyes, hair, face refinements
- [x] Character: clothing details, hands + nails, pose alignment with desk/laptop
- [x] Character: idle animation (blink, gaze micro-saccades, breathing, idle typing glance)
- [x] Camera: FOV/framing, constraints, intro dolly, responsive target
- [x] Post-processing: bloom, DoF, vignette/grain, OutputPass, fallback
- [x] HUD/loading/UI polish + quality control + mobile layout
- [x] Performance optimization & per-tier tuning
- [x] Responsive & reduced-motion verification

## 15. Testing checklist

- [x] `npm run lint`
- [x] `npm run typecheck`
- [x] `npm run build`
- [x] Unit tests still pass (`npm test`)
- [x] Visual check: desktop screenshot (1280×800 / 1920×1080) — framing, character realism,
      lighting, shadows, laptop orientation, no console errors
- [x] Visual check: mobile viewport (390×844) — composed scene, UI does not cover face
- [x] Visual check: tablet viewport (768×1024)
- [x] Orbit drag + zoom + constraints work; no clipping
- [x] All five topic buttons + typing toggle work; speech/caption works
- [x] Loading screen → fade transition works
- [x] Quality selector cycles tiers without errors
- [x] WebGL fallback path intact (`FallbackPanel` code path)
- [x] No console errors/warnings; no failed network requests; no extra external assets
- [x] Reduced-motion mode works

---

## 16. Verification notes

- `npm run lint`, `npm run typecheck`, `npm run build` (13 routes), `npm test` (45 tests): pass.
- Visual review (headless Chromium, software WebGL): desktop 1440×900 at low and high tiers,
  mobile 390×844, tablet 768×1024 with reduced motion. Screenshots reviewed for framing,
  lighting, materials, laptop orientation, hair/eye/nose shapes, UI placement.
- Interaction check (headless): orbit drag, wheel zoom, Projects topic speech/caption,
  quality cycle (`low → medium`) — all worked; no runtime errors. Only warning seen is the
  `THREE.Clock` deprecation emitted by the R3F runtime (not project code).
- WebGL fallback check (`--disable-webgl`): `FallbackPanel` text portfolio renders, no canvas.
- Not verified: real GPU frame rate on desktop/mobile hardware (headless used software
  rendering), tactile feel of orbit inertia, and audio playback quality of speech output.
- The character is still a procedural, code-built 3D avatar (no external realistic GLTF
  asset). Proportions, materials, eyes, hair, clothing, pose, and idle motion are improved
  substantially, but it remains a stylised-realistic procedural person, not a scanned human.
