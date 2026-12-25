---
name: playwright-strict-e2e
description: Deterministic Playwright E2E authoring and review rules enforcing accessibility-first locators, web-first assertions, cross-platform webServer configs, and zero arbitrary sleeps.
category: testing
version: 1.0.0
tags: [playwright, e2e, testing, qa, ci]
---

# Strict Playwright E2E Engineering

Use this skill whenever writing, refactoring, or debugging Playwright end-to-end tests.

## Non-Negotiable Rules

### 1. Locator Priority Order
Always choose locators in this strict order:
1. `page.getByRole(...)` (matches accessible roles and names)
2. `page.getByLabel(...)` (matches form controls)
3. `page.getByText(...)` (for non-interactive content)
4. `page.getByTestId(...)` (for complex containers like virtualized grids or SVG stages)

Never use fragile CSS selectors (`.btn-primary > span:nth-child(2)`) or XPath.

### 2. Avoid Strict-Mode Regex Collisions
When matching button or menuitem labels with regexes, anchor the pattern (`new RegExp("^" + label, "i")`) or pass `{ exact: true }` so a short label like `"Sequence"` does not collide with a card description containing the word `"sequence"`.

### 3. Ban Arbitrary Timeouts
Never call `page.waitForTimeout(...)`. Use web-first auto-retrying assertions instead:

```ts
await expect(page.getByTestId("inspector-drawer")).toBeVisible();
await expect(page.getByTestId("match-count")).toContainText("/ 25,000 rows");
```

### 4. Cross-Platform `webServer` Configuration
Never hardcode `npm.cmd` (breaks Linux CI) or `npm` (can fail on Windows PowerShell). Select the command dynamically in `playwright.config.ts`:

```ts
const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";

export default defineConfig({
  webServer: {
    command: `${npmCmd} run preview -- --host 127.0.0.1 --port 4173`,
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
  },
});
```

### 5. Test Real User Flows End-to-End
Always cover:
- Primary happy path rendering and state transitions.
- Real file downloads via `page.waitForEvent("download")` asserting `suggestedFilename()`.
- Invalid input error alerts (`page.getByRole("alert")`).

## Verification Gate

```bash
npm run typecheck
npm run build
npx playwright test
```
