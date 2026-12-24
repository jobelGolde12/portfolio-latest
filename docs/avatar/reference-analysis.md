# Avatar reference analysis

Identity reference: `public/profile.png` (portrait, dark hair, thin black-rim glasses, white shirt, dark tie, black suit jacket, warm key light from upper right, looking up and right).

## Observed features used
- Masculine face, medium-broad lower face, defined jaw, rounded-square chin.
- Dark, dense, swept-back hair with volume on top and tapered sides.
- Dark brown eyes, dark eyebrows.
- Warm medium-brown skin under daylight.
- Thin black-rim glasses (added to Head.tsx).
- Suit/tie outfit (existing procedural body kept, materials improved via palette).

## Not captured (manual asset work required)
- Exact facial proportions, nose bridge/tip, lip shape, ear shape, hairline silhouette.
- The current head is procedural geometry (`lib/character/headGeometry.ts`), not sculpted from the photo.
- To achieve true likeness, replace the procedural head with a sculpted/rigged GLB head and map morph targets (see likeness-validation.md).
