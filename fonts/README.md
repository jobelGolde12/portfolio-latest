# Brand fonts

The HIFI type scale names two families:

| Role          | Family         | Weights        |
| ------------- | -------------- | -------------- |
| Display / UI  | Space Grotesk  | 400 · 500 · 600 |
| Console       | Space Mono     | 400 · 700      |

They are vendored here as static TrueType files so the brand-asset scripts
(`npm run generate:og`, `npm run generate:resume`) can render without a
network connection or a system-wide font install.

- **Space Grotesk** — SIL Open Font License 1.1. The upstream
  `SpaceGrotesk[wght].ttf` is a variable font; the three files here are static
  instances cut at `wght=400`, `500` and `600` with `fonttools varLib.instancer`.
- **Space Mono** — SIL Open Font License 1.1, unmodified.

The site itself does **not** use these files — it loads the families through
`next/font/google` in `app/fonts.ts`, which self-hosts and subsets them for
the web. These copies exist only for the PDF and PNG generators.

To refresh them:

```bash
# Variable source
curl -L -o /tmp/SpaceGrotesk.ttf \
  "https://raw.githubusercontent.com/google/fonts/main/ofl/spacegrotesk/SpaceGrotesk%5Bwght%5D.ttf"

# Static instances
fonttools varLib.instancer /tmp/SpaceGrotesk.ttf wght=400 -o SpaceGrotesk-Regular.ttf
fonttools varLib.instancer /tmp/SpaceGrotesk.ttf wght=500 -o SpaceGrotesk-Medium.ttf
fonttools varLib.instancer /tmp/SpaceGrotesk.ttf wght=600 -o SpaceGrotesk-SemiBold.ttf

# Space Mono
curl -L -o SpaceMono-Regular.ttf \
  "https://raw.githubusercontent.com/google/fonts/main/ofl/spacemono/SpaceMono-Regular.ttf"
curl -L -o SpaceMono-Bold.ttf \
  "https://raw.githubusercontent.com/google/fonts/main/ofl/spacemono/SpaceMono-Bold.ttf"
```
