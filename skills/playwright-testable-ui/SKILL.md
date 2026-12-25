---
name: playwright-testable-ui
description: Frontend component authoring rules that make React, Vue, and Svelte UIs durably locatable by Playwright tests and coding agents using semantic roles, accessible labels, and stable data-testid attributes.
category: testing
version: 1.0.0
tags: [playwright, frontend, react, aria, data-testid, accessibility]
---

# Authoring Testable Frontend Components

Use this skill when building or refactoring UI components so automated tests and browser agents can interact with them reliably without fragile CSS selectors.

## Semantic-First Markup Rules

1. **Native elements over clickable `<div>`s**: Use `<button type="button">` for actions, `<a>` for navigation, `<input>` / `<select>` for form controls.
2. **Accessible names on every icon button**: Any button containing only an SVG icon must include `aria-label` (for example `aria-label="Close inspector"`, `aria-label="Zoom in"`, `aria-label="Clear filter"`).
3. **Explicit ARIA state attributes**:
   - Tabs: `role="tablist"`, `role="tab"`, `aria-selected={active}`.
   - Toggle buttons: `aria-pressed={active}`.
   - Menus and dropdowns: `aria-haspopup="menu"`, `aria-expanded={open}`, `role="menu"`, `role="menuitem"`.
   - Dialogs: `role="dialog"`, `aria-modal="true"`, `aria-label="..."`.
   - Validation banners: `role="alert"`.

## Durable `data-testid` Conventions

Add `data-testid` only where semantic roles are insufficient (virtualized grids, SVG render stages, telemetry readouts, slide-over drawers):
- Use kebab-case nouns describing the domain role (`data-testid="data-grid"`, `data-testid="diagram-stage"`, `data-testid="inspector-drawer"`, `data-testid="match-count"`).
- Never embed array indices or transient CSS state into `data-testid`; in lists, use a stable domain key if needed.
- Never rename an existing `data-testid` without updating its E2E assertions in the same commit.
