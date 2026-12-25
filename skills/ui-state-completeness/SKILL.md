---
name: ui-state-completeness
description: Component state-machine audit ensuring every interactive surface handles default, hover, focus, active, loading, empty, error, disabled, and long-text overflow states cleanly.
category: ui
version: 1.0.0
tags: [ui, state-machine, ux, components, resilience]
---

# Interactive UI State Completeness

Use this skill to audit React, Vue, or Svelte components before shipping so users never hit blank screens, silent failures, or broken layouts on edge-case states.

## Nine Mandatory Component States

Verify every data-driven view and interactive control covers:

1. **Default / Populated**: Realistic domain data rendered with clean alignment.
2. **Hover**: Subtle neutral surface shift (`hover:bg-white/[0.06]`) without layout shift.
3. **Keyboard focus-visible**: Clear focus ring reachable via `Tab` and operable via `Enter` / `Space` / `Escape`.
4. **Active / Selected**: Distinct selected row, active tab (`aria-selected="true"`), or pressed toggle (`aria-pressed="true"`).
5. **Disabled**: Explicit `disabled` attribute, reduced opacity (`disabled:opacity-40`), and non-clickable behavior when prerequisites are missing.
6. **Loading / Pending**: Immediate feedback during async file opens, exports, or long filters without freezing scroll or input.
7. **Empty**: Intentional empty state explaining why nothing is shown and what action resolves it (`No matching rows` + hint to clear filter).
8. **Error**: Inline `role="alert"` banner displaying the exact actionable error (`Invalid regex: ...`, `Syntax error`) without destroying the user's current input or wiping the last valid output unnecessarily.
9. **Overflow / Extreme Strings**: Very long filenames, deeply nested JSON values, or 50+ columns truncate cleanly (`truncate`, `break-all`, `overflow-auto`) without breaking parent flex containers.

## Verification Rule

Every modal, drawer, and dropdown must close on `Escape` and outside click, and return focus cleanly without leaving stale overlays blocking pointer events.
