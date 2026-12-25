---
name: ui-craft-audit
description: Systematic UI craft and visual audit workflow for dark and light engineering tools, enforcing 4px spacing grids, neutral surface hierarchy, hairline borders, sentence-case copy, and viewport checks.
category: ui
version: 1.0.0
tags: [ui, ux, design-systems, accessibility, audit]
---

# UI Craft and Visual Audit

Use this skill to audit and refine application interfaces so they read as deliberate, quiet engineering tools rather than generic templates.

## Nine-Point Audit Checklist

1. **Spacing rhythm**: Every height, margin, padding, and gap sits on a 4px grid (`h-8`, `h-10`, `h-12`, `p-4`, `gap-2`). Remove one-off pixel nudges such as `mt-[13px]` or `py-[11px]`.
2. **Quiet neutral surfaces**: Keep chrome neutral (`#09090b` canvas, `#111114` raised panels, `rgba(255,255,255,0.08)` hairline borders). Let content, charts, or data carry visual richness.
3. **Zero visual noise**: Remove hue gradients on backgrounds, glowing shadows, neon borders, pulsing indicators, and decorative badges.
4. **Three text roles**: Use primary (`#f4f4f5`), secondary (`#a1a1aa`), and muted (`#71717a`). Avoid introducing arbitrary intermediate shades.
5. **Primary action contrast**: On dark surfaces, an off-white primary button (`#f4f4f5`) with dark ink (`#09090b`) provides crisp contrast (> 15:1) without visual clutter.
6. **Consistent icon stroke**: Use a single icon set (such as Lucide) at uniform sizes (`14px` to `18px`) and stroke width (`1.5`), inheriting the adjacent text role color. Never use emojis as UI icons.
7. **Sentence case everywhere**: Replace `UPPERCASE TRACKED LABELS` with plain sentence case (`Top values`, `Numeric distribution`, `Canvas theme`).
8. **Tabular numerals**: Apply `tabular-nums` to counters, row numbers, byte sizes, timings, and right-aligned numeric columns so digits never jitter during updates.
9. **Honest, restrained copy**: Remove exclamation marks, hype adjectives, and fake marketing claims. Keep labels short (`Search`, `Export`, `Open file`).

## Live Viewport Verification

Always render the running application in a real headless browser and inspect screenshots at both desktop (`1440x900`) and compact (`1024x768`) viewports:
- Confirm zero horizontal page overflow.
- Confirm drawers, modals, and dropdown menus never clip off-screen.
- Confirm empty states and error alerts maintain readable contrast (>= 4.5:1).
