---
name: playwright-deep-qa
description: High-efficiency Playwright QA architecture covering parallel worker isolation, zero-console-error guards, deterministic network mocking with page.route, download integrity checks, and trace debugging.
category: testing
version: 1.0.0
tags: [playwright, qa, testing, mocking, trace, ci]
---

# Deep Playwright QA and High-Efficiency E2E

Use this skill to scale Playwright suites beyond smoke tests while keeping execution fast, parallel-safe, and flake-free.

## High-Efficiency Suite Architecture

### 1. Zero-Tolerance Runtime Error Guard
Attach `pageerror` and `console` error listeners in a shared `test.beforeEach` hook so uncaught exceptions, failed dynamic chunk imports, and React hydration errors fail the test immediately:

```ts
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.goto("/");
});
```

### 2. Deterministic Network Mocking (`page.route`)
Never depend on flaky external APIs in E2E suites. Intercept third-party requests with `page.route(...)` to return deterministic JSON fixtures, simulate `500` error states, and test offline resilience.

### 3. Verify Real Downloaded Payloads
When testing export flows (`SVG`, `PNG`, `PDF`, `CSV`, `JSONL`), do not stop at `suggestedFilename()`. Read the downloaded file path via `await download.path()` and assert non-zero size and magic headers (`%PDF-1.4`, `<svg`, valid CSV header).

### 4. Strict Parallel Isolation
- Never share mutable files, localStorage keys, or database rows between tests running in parallel workers.
- Keep `fullyParallel: true` and target sub-15-second total local suite runtime.

### 5. Trace-First Flake Diagnosis
Keep `trace: "on-first-retry"` in `playwright.config.ts`. When a test fails in CI, inspect the recorded trace timeline (DOM snapshots, network waterfall, console logs) instead of blindly adding retries or sleeps.
