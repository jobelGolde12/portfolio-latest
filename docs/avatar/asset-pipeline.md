# Digital human asset pipeline

The portfolio ships with a procedural character by default so animation, IK and
interactions keep working. A production digital human can be dropped in without
changing the scene code.

## Asset contract (GLB / GLTF)

Place the file at `public/models/character.glb` and set
`NEXT_PUBLIC_CHARACTER_MODEL_URL=/models/character.glb`.

Required structure:

- One root node named `Character`.
- Skeleton with bones: `hips, spine, chest, neck, head, leftShoulder,
  leftUpperArm, leftForearm, leftHand, rightShoulder, rightUpperArm,
  rightForearm, rightHand, leftThigh, leftShin, leftFoot, rightThigh,
  rightShin, rightFoot`.
- Morph targets on the head mesh: `jawOpen`, `mouthSmile`, `eyeBlinkLeft`,
  `eyeBlinkRight`, `browRaise`.
- Separate meshes/materials for skin, hair, eyes, suit, shirt, tie, shoes.
- Morph target names must match the speech controller in `lib/character/audio.ts`.
- Texture maps: base color, normal, roughness, (optional) subsurface/thickness.

## Authoring workflow

1. Use the supplied `public/profile.png` as the primary identity reference.
2. Sculpt the head in Blender from the four views; match cranial volume,
   forehead, eye sockets, nose, jaw, chin, ears, neck.
3. Rebuild body anatomy and seated proportions; correct shoulders, arms,
   hands, legs, pelvis.
4. Model suit jacket, shirt and tie as separate garment meshes with real
   thickness, lapels, collar, cuffs, buttons, pockets.
5. Create realistic hands with five fingers and nails.
6. Author hair as optimized hair cards or layered strands; thick dark hair,
   raised front, fuller top, short sides, natural taper.
7. Paint PBR textures: skin base/normal/roughness/micro-normal; fabric weave
   normal/roughness; hair alpha/normal.
8. Rig and skin; add morph targets for speech and blinking.
9. Export as GLB with Draco compression and KTX2 textures.
10. Drop into `public/models/character.glb` and set the env var.

## Validation

Capture the renders listed in the task spec (default camera, front close-up,
three-quarter views, profile, upper body, suit/collar, hands, seated lower
body, interactive pose) and compare against `public/profile.png`.

## Current status

- Procedural character remains the default. True facial likeness, garment
  construction and photoreal skin are NOT yet achieved; they require the
  external authoring steps above. The procedural character is an interim
  fallback, not a finished digital human.
- No Blender source or GLB exists in this repository.
- Lip sync remains amplitude-based approximation until phoneme timing JSON
  and morph targets are wired.
