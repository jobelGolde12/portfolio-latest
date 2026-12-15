# Design direction

Short record of the visual decisions this portfolio follows, so future changes
stay consistent.

## Identity (keep)

- **Light editorial canvas.** White page, near-black ink, hairline dividers.
  No dark mode, no gradients, no glass, no glow.
- **Near-square geometry.** Corners stay at 2px (`--radius-sm`) for panels,
  buttons, images and inputs. No large `rounded-*` cards.
- **One accent.** Dusty pink (`--color-accent-signal`) appears only on the
  availability dot. Everything else is ink, white, and grey.
- **Type split.** Geist Sans for display and reading text, Geist Mono for
  eyebrows, dates, tags and counters.
- **Index rows, not cards.** Projects, skills, services and experience are laid
  out as ruled rows with an alternating two-column project rhythm.

## `design_skills/` reference sheets

`design_skills/*` describe the "HIFI" style: a dark, lemon-accented terminal
look. The explicit project requirement — preserve this portfolio's existing
identity — wins over that palette. The *structural* rules from those sheets are
applied and kept:

- flat planes separated by 1px hairlines instead of shadows;
- square corners;
- a single chromatic accent;
- mono type for metadata and navigation;
- one ruled grid per section;
- no decorative glows, blurs or gradient text.

## Type scale

| Role | Class / token | Notes |
| --- | --- | --- |
| Section title | `.section-title` | one size and weight for every `<h2>` |
| Section lead | `.section-lead` | one supporting sentence, max `max-w-lg` |
| Eyebrow | `.editorial-label` | mono, 11px, uppercase, tracked |
| Body | `text-base` + `leading-[1.75]` | never pure black on white |
| Metadata | `font-mono text-xs` | dates, indexes, tags |

## Spacing

8px grid. Section padding is `py-24` (`md:py-32`). Section headers sit `mb-12`
(`md:mb-16`) above the content. Rows inside a section use `gap-x-10` and
`py-8`/`py-10`.

## Motion

Tokens live in `lib/motion.ts`:

- easing `cubic-bezier(0.16, 1, 0.3, 1)` for everything;
- 0.18s hover/press, 0.3s menus and dialogs, 0.5s scroll reveals;
- 12px travel, 0.06s stagger;
- entrance only once per element, triggered at `-80px` from the viewport edge.

Rules:

- Animate `transform` and `opacity` only.
- One reveal per section (or one per project row), not one per child element.
- The hero entrance is CSS (`.rise-in`) so it works before JavaScript loads.
- `prefers-reduced-motion` turns off every reveal and the global CSS
  transition/animation kill-switch covers the rest.
