---
name: ui-design-tokens
description: Three-layer design token architecture (primitive, semantic, component) with WCAG 2.2 AA/AAA contrast enforcement, neutral dark/light ramps, and consistent focus-visible rings.
category: ui
version: 1.0.0
tags: [design-tokens, colors, typography, wcag, accessibility]
---

# Design Token Architecture and Accessibility

Use this skill when establishing or auditing color palettes, typography scales, borders, and WCAG 2.2 compliance for an application.

## Three-Layer Token Hierarchy

1. **Primitive tokens**: Raw neutral ramp (`#09090b`, `#111114`, `#18181b`, `#27272a`, `#52525b`, `#71717a`, `#a1a1aa`, `#d4d4d8`, `#f4f4f5`) and semantic hues.
2. **Semantic tokens**: Surface roles (`bg-canvas`, `bg-panel`, `border-subtle`, `text-primary`, `text-secondary`, `text-muted`, `status-error`).
3. **Component tokens**: Control heights (`32px` compact, `36px` menu row, `48px` header), radii (`6px` controls, `12px` dialogs), and focus rings.

## Contrast and Keyboard Standards (WCAG 2.2)

- **Normal text (< 18px)**: minimum `4.5:1` contrast ratio against its surface.
- **Large text (>= 18px) and UI borders/icons**: minimum `3:1` contrast ratio.
- **Keyboard focus**: Every interactive element (`button`, `a`, `input`, `select`, `[role="tab"]`) must render a visible focus indicator (`focus-visible:outline` or crisp border shift) when navigated with `Tab`.
- **Never rely on color alone**: Pair error or status colors with explicit text (`Syntax error`, `Ready`, `Invalid regex`) and ARIA `role="alert"`.

## Typography Discipline

- Maximum two font families: one clean UI sans-serif and one monospace face for code, filenames, metrics, and keycaps.
- Use weights `400` and `500` (and `600` sparingly); avoid `700` to `900` heavy weights in dense desktop tools.
- Enforce `font-variant-numeric: tabular-nums` on every counter, row index, percentage, and timing readout.
