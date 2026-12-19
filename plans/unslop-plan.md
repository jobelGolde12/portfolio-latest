# Unslop plan — polish mode

Source: https://github.com/heydamir/unslop (skill `unslop`, Damir Sokolovsky, CC BY 4.0).
Snapshot taken with the skill's own `scripts/snapshot.mjs` (`unslop/original.html` + `unslop/original.live.png`), then cross-checked against source. The live screenshot could not be viewed directly (this agent can't take image input), so findings are code-level.

## Direction (5 lines, per the skill)

- **Product:** Jobel Golde — full-stack work for schools, barangays and small teams (Laravel/Vue by fate, React/Next.js by choice).
- **Character:** exact, dry, a little warm under the skin (boring-on-purpose systems, eleven-line mono meta).
- **World:** a documentation binder / logbook past midnight — Void Black pages, warm city-light blur, ruled hairlines, lemon as the only ink that matters.
- **Moments:** the live embedded project iframes (framing real deployments is the craft), and the JSON payload panel (the projects endpoint typeset as data).
- **Signature:** the lemon delta — first-word-only accent on every headline, `[01]`-style mono indexes, `GET /projects — 200 OK` framing.

**Brand kept unchanged:** Lemon Signal `#f2ff66`, Void Black `#000`, square corners (`--radius-*: 0px`), Space Grotesk + Space Mono, 4px base unit. The HIFI system is the brand; only residual slop signs get fixed (the skill's "light slop / polish" rule).

## Audit — signs found (file → fix)

### Motion (the main debt)
1. `.animate-signal-pulse` — infinite pulse on the footer status dot, `app/globals.css:478`, used `components/Footer.tsx:42`, `components/ui/badge.tsx:33`. Fix: remove the animation; keep a static dot (presence is the point, not the loop). Remove the class/keyframes from CSS.
2. `ProjectPreview` skeleton `animate-pulse`, `components/ProjectPreview.tsx:148` — loading state is a legitimate use, but the skill says `animate-pulse` is a sign. Fix: keep the skeleton, drop the pulse animation; show the existing "Loading live preview…" text quietly.
3. `dash-stream` infinite loop, `app/globals.css:321`, `components/ScanField.tsx` — kinetic decoration; not needed to understand the hero. Fix: remove the `ScanField` dashes (keep the three glyph columns static, `hidden lg:block`, no flicker).
4. `glyph-flicker` loop, `app/globals.css:338`. Fix: static glyphs (remove the animation).
5. `band-drift` on the warm bands, `app/globals.css:366` (`transition-all`-ish ambient motion). Fix: static gradient (remove the keyframes/animation). Keep the warm atmosphere itself — it's the brand.
6. Hover zoom `group-hover:scale-[1.015]`/`[1.02]`, `app/themes/page.tsx:61`, `components/Projects.tsx:126`, `components/ProjectPreview.tsx:26`. Fix: remove scale; image sits still while the label/border state carries the hover (ProjectPreview already does this via `group-hover:border-border-strong` + focus ring).

### Surfaces / color
7. Glass treatment: `bg-bg-glass` (white at 7%) + `backdrop-blur` — `app/globals.css` `.smoked-panel` (`box-shadow: --shadow-glint` inset highlight), `components/Timeline.tsx:31` `bg-bg-surface/70` + `backdrop-blur-[2px]`. Fix: flatten to solid `--color-bg-surface` (`#121212`) with the existing hairline borders; drop `.smoked-panel` and `--color-bg-glass` if unused elsewhere.
8. `--shadow-glint` is neutral, in-palette depth — allowed by the skill (dark depth from steps + hairlines). If `.smoked-panel` goes, the token can stay (unused) or be removed; remove to keep clean.

### Type
9. Negative tracking on smaller text (`tracking-[-0.03em]`/`-0.04em` on 24–36px titles): `app/themes/page.tsx:29,69`, `app/blog/page.tsx:20,46`, `app/blog/[slug]/page.tsx:88`, `app/error.tsx:22`, `app/not-found.tsx:9`, `components/Footer.tsx:127`. Skill allows -0.02em only at 40px+, -0.03em at 56px+. Fix: `tracking-normal` on those headings (giant Footer wordmark at 13vw is display-size; keep `-0.02em` max there).
10. Tracked uppercase as the *system* label style: `.editorial-label` (`.tracking-label: 0.14em`, uppercase, ubiquitous), the mono `font-bold uppercase` used system-wide (`components/ui/button.tsx`, `components/Navbar.tsx`, `components/Hero.tsx`, `components/Services.tsx`, `components/Contact.tsx`, `components/Projects.tsx`, `components/ProjectPreview.tsx`, `components/ui/input.tsx`, `components/ui/textarea.tsx`, `components/ui/badge.tsx`, `components/Shell.tsx`), plus `tracking-wider` in `app/admin/proxy-logs/page.tsx` and `components/CommandPalette.tsx:136`. Skill: sentence case, tracking 0 (or 0.01em) for anything under 16px. Fix: `.editorial-label` → sentence case, `tracking-normal`, keep mono 11px; nav/buttons/form labels keep mono but lose `uppercase` + wide tracking + 700 weight where it shouts; keep the visual hierarchy (size/color) instead. Blog/admin keep mono meta but sentence case.
   - Note this is a wide sweep; do it as one mechanical pass with a checklist, and verify the design still reads (same sizes/fonts/colors, only case+tracking+weight change).

### Details (radii)
11. Radius inconsistency: everything is square `rounded-sm` (0px token — intentional HIFI "square corners everywhere"), but `components/CommandPalette.tsx` uses `rounded` (4px) on the search kbd (`:124` `rounded`) and footer keycaps (`:166,170,174`). Fix: `rounded-none` (square) to match the system, or a deliberate radius scale — square matches HIFI; keep `rounded-none`.

### Copy
12. No exclamations, no hype words, no emoji, no unverified claims found — copy is already unusually clean (skill checklist item satisfied).
13. Section titles in sentence case headings but rendered with `AnimatedHeadline` character animation — fine (entrance only, respects reduced motion via `useReducedMotion` + the CSS kill-switch).
14. `READ MORE`-style generic CTA labels: `components/Projects.tsx` "View website"/ anti-jargon copy is fine; keep. (No change.)

### Layout (per skill, polish mode keeps existing)
15. No layout changes. Section order, content widths, hero composition stay. The skill's hero guidance (one bright element, quiet chrome) is already satisfied by the live-iframe wells + JSON panel moments.

## Passes to run (in skill order, as feasible for an existing system)

1. **Spacing** — verify 4px scale; no changes expected (page already on 4px grid tokens).
2. **Color** — keep Lemon accent, neutral ramp; flatten glass surfaces (removes 7–8).
3. **Icons** — no emoji icons; verify single lucide set and size consistency (`h-4 w-4` / `h-3.5 w-3.5` are in-range, 14–16px). One pass to normalize any `w-4 h-4` vs sized utility forms in `CommandPalette.tsx` (`w-4 h-4` ≠ `h-4 w-4` stylistically but renders identically — normalizing for tidiness).
4. **Copy** — verified clean; no changes.
5. **Type** — sentence-case tracked labels out, negative tracking off small text (removes 9–10).
6. **Layout** — unchanged per polish mode.
7. **Details** — square keycaps (11); keep the `[01]` index + keycap idea (skill-blessed signature uses).
8. **Visuals** — warm band stays, flattened (static, solid overlays instead of blur-behind-glass).
9. **Motion** — remove infinite loops (1–5), remove hover zoom (6); keep `prefers-reduced-motion` kill-switch, one ease-out, named transitions.

## Verification

- `npx tsc --noEmit`, `npx eslint` on touched files, `npm test` (Vitest), `npx playwright test` — all must pass.
- Dev server screenshot (Playwright) of `/#projects` and `/#experience` before/after for visual compare.
- Grep sweeps for the removed sign patterns (pulse, scale hover, backdrop-blur, `tracking-[-`, uppercase+bold system-wide).

## Assumptions (no user input available in auto mode)

- Scope = Polish (light slop). Existing HIFI brand/system, layout and content are kept.
- "Remove the AI slop" = apply the unslop skill's fixes to residual signs, not a full redesign.
- Story video: not requested, skipped (it needs ffmpeg + a presentation page; ~10 min). Mentioned in the report.
- The commented-out Suitora entry keeps its "AI-powered" prose (comment, removed from Projects section already; not rendered).
