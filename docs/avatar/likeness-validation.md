# Likeness validation

## Current state
- Head geometry is procedural (`lib/character/headGeometry.ts`), not identity-matched.
- Glasses added as a strong identity cue.
- Skin tone set to `SKIN` (warm medium brown) from `lib/character/palette.ts`.
- Hair remains procedural black hair with volume.

## Required manual steps for true likeness
1. Sculpt or reconstruct a head from `public/profile.png` in Blender (front + request profile/3-quarter photos).
2. Match: head width/height ratio, eye spacing, nose width/position, mouth width, jaw contour, chin, hairline, hair volume.
3. Export a GLB with facial morph targets named per `lib/character/morphTargetMap` (to be added) and rig.
4. Replace procedural head in `components/three/character/Head.tsx` with GLTF-loaded head, keeping the animation channel.
5. Add glasses geometry to the rigged head.
6. Render front, 3/4 L/R, profiles and compare to photo under comparable lighting.

## Validation views to capture
- Front neutral, 3/4 left, 3/4 right, left profile, right profile.
- Neutral, slight smile, speaking.
- Existing portfolio camera.
