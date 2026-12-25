---
name: ui-viewport-audit
description: Multi-viewport visual inspection workflow using headless Playwright screenshots at desktop, compact laptop, and mobile widths to catch horizontal overflow, clipped drawers, and broken hierarchy.
category: ui
version: 1.0.0
tags: [ui, viewport, responsive, playwright, visual-audit]
---

# Multi-Viewport Visual Audit

Use this skill after building or modifying any web or desktop interface to verify rendered pixels rather than guessing from JSX or CSS alone.

## Standard Viewport Matrix

Capture and inspect live screenshots across three canonical breakpoints:
- **Desktop**: `1440x900` (primary workstation layout, drawers open, menus expanded)
- **Compact laptop**: `1024x768` (split panes, toolbars, and side panels under width pressure)
- **Mobile** (when responsive web is in scope): `390x844` (stacked flow, touch targets >= 44px)

## Automated DOM + Pixel Checks

Run a Playwright check against the production `vite preview` build that verifies:

1. **Zero horizontal page overflow**:
   `document.documentElement.scrollWidth <= document.documentElement.clientWidth`
2. **Zero clipped interactive controls**:
   Top-bar buttons, selects, and menus stay strictly inside `window.innerWidth` and `window.innerHeight`.
3. **Zero text collision**:
   Truncated labels use `min-w-0` + `truncate` inside flex containers so long filenames or values never push sibling actions off-screen.
4. **Proportional data visuals**:
   Charts, diagrams, and distribution bars scale cleanly (avoid collapsing SVGs inside flex items or rendering 2% sliver bars on high-cardinality distributions).

## Redline Iteration Loop

1. Capture screenshots of primary view + open modal/drawer states.
2. Inspect every screenshot directly and list concrete defects with exact file paths and pixel values.
3. Fix all defects in one batch, rebuild, and re-capture to confirm every issue is resolved.
