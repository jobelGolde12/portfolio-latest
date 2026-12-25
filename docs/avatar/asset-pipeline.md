# Digital human asset pipeline

The portfolio ships with a procedural character by default. A production
digital human can be dropped in without changing scene code: put a GLB in
`public/models/` and set `NEXT_PUBLIC_CHARACTER_MODEL_URL=/models/character.glb`
in `.env`.

The scene reads the URL from the environment and does not probe for a file, so a
missing asset never costs a 404 request. If the file is missing, slow, or
invalid, the scene keeps the procedural character. Nothing else breaks.

## Loader behaviour

- `components/three/character/CharacterRoot.tsx` decides which character runs.
- `components/three/character/CharacterModel.tsx` loads, clones (skinned meshes
  are cloned with `SkeletonUtils`), fits, lights and animates the asset.
- The asset is scaled so its height matches a seated adult (about 1.3 m from the
  floor to the crown) and is placed with its lowest point on the floor, centred
  on the desk in X and Z.
- `castShadow` and `receiveShadow` are enabled on every mesh,
  `envMapIntensity` is set to 0.85, and meshes are excluded from frustum culling
  so a skinned mesh never disappears at a screen edge.
- If the GLB contains animation clips, the clip whose name matches `/idle/i` is
  played on a loop. If it has no clip, the character is static until the morph
  targets (below) move.
- Morph targets are driven every frame from the shared animation channel:
  speech envelope, randomized blinks, brow lift on greeting, relaxed smile.

## Asset contract (GLB / GLTF)

### Units and orientation

- Metres, Y up, facing **+Z** (toward the camera).
- Origin at the floor between the feet.
- Seated pose, hands resting on a desk at 0.758 m, laptop in front.

### Structure

- One root node named `Character`.
- Skeleton bone names (used for retargeting and debugging):
  `hips, spine, chest, neck, head, leftShoulder, leftUpperArm, leftForearm,
  leftHand, rightShoulder, rightUpperArm, rightForearm, rightHand, leftThigh,
  leftShin, leftFoot, rightThigh, rightShin, rightFoot`.
- Separate meshes and materials for skin, hair, eyes, suit, shirt, tie, shoes.
  Name the skin material with `skin` in it: the loader then enables a slight
  sheen on it.
- Material setup: PBR metal/rough (`MeshStandardMaterial` or
  `MeshPhysicalMaterial`), no unlit materials. Glass and eyes may use
  transmission and clearcoat.
- Texture maps: base colour (sRGB), normal, roughness (linear), optional
  thickness/subsurface and AO. Keep every texture colour-managed: base colour
  in sRGB, data maps in linear.

### Morph targets (facial animation)

Names are matched case-insensitively, with these accepted aliases:

| Purpose | Preferred | Also accepted |
| --- | --- | --- |
| Mouth open | `jawOpen` | `mouthOpen`, `JawOpen`, `viseme_aa` |
| Blink left | `eyeBlinkLeft` | `eyeBlink_L`, `BlinkLeft` |
| Blink right | `eyeBlinkRight` | `eyeBlink_R`, `BlinkRight` |
| Brow lift | `browRaise` | `browInnerUp`, `BrowRaise` |
| Smile | `mouthSmile` | `mouthSmileLeft`, `Smile` |

Any missing morph is skipped; partial rigs are fine.

### Animation clips

- Optional. One clip named `Idle` (or any name containing `idle`) loops.
- Keep the idle subtle: breathing, small weight shifts, tiny head motion.

### Budgets

- Triangles: 60k–120k for the whole character.
- Materials: 6–10.
- Textures: 2k × 2k body/skin, 1k × 1k details, KTX2 or WebP; total under 12 MB.
- One skinned mesh per garment is better than many small meshes.
- Export with Draco geometry compression and KTX2 textures.

## Authoring workflow

1. Use `public/profile.png` as the primary identity reference.
2. Sculpt the head from the four views; match cranial volume, forehead, eye
   sockets, nose, jaw, chin, ears and neck.
3. Rebuild body anatomy and seated proportions: shoulders, arms, hands, legs,
   pelvis.
4. Model the suit jacket, shirt and tie as separate garments with real
   thickness, lapels, collar, cuffs, buttons and pockets.
5. Create hands with five fingers and nails.
6. Author hair as optimized cards or layered strands: thick dark hair, raised
   front, fuller top, short sides, natural taper.
7. Paint PBR textures: skin base/normal/roughness/micro-normal, fabric weave
   normal/roughness, hair alpha/normal.
8. Rig and skin, then add the morph targets above.
9. Export as GLB (Draco + KTX2) and drop it at `public/models/character.glb`.
10. Check: `node scripts/shot.mjs http://localhost:3000/ /tmp/character.png 1280 800`.

## Validation

Capture the default camera view, a front close-up, three-quarter views, profile,
upper body, suit/collar, hands, seated lower body, and the interactive
(typing/talking) pose. Compare against `public/profile.png`.

## Current status

- The procedural character is still the default. True facial likeness, garment
  construction and photoreal skin are **not** achieved by it; it is an interim
  fallback, not a finished digital human.
- No GLB or Blender source exists in this repository. The loader path is tested
  with a throwaway morph-target GLB, not with a production asset.
- Lip sync is amplitude-based until phoneme timing JSON and the morph targets
  above are authored.
