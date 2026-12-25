<p align="center">
  <img src="./assets/logo.svg" alt="swarm-skills" width="84" height="84" />
</p>

<h1 align="center">swarm-skills</h1>

<p align="center">
  High-engineering agent skills for multi-agent swarms, UI craft and viewport audits, deep Playwright QA, Rust + Tauri v2 desktop apps, high-throughput I/O, and skill security auditing, with a zero-dependency multi-agent CLI.
</p>

<p align="center">
  <a href="https://github.com/rodyuzuriaga/swarm-skills/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/rodyuzuriaga/swarm-skills/ci.yml?style=flat-square&label=CI" alt="CI" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-27272a?style=flat-square" alt="License" /></a>
  <img src="https://img.shields.io/badge/runtime-Zero%20Dependencies-18181b?style=flat-square" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/skills-16%20modules-18181b?style=flat-square" alt="16 Skills" />
</p>

## Overview

Generic prompts produce flaky tests, bloated dependencies, inconsistent UIs, and broken desktop binaries. `swarm-skills` ships 16 production `SKILL.md` modules distilled from real Rust, Tauri v2, TypeScript, UI craft, multi-viewport auditing, Playwright QA, Android BLE, and multi-agent swarm workflows, paired with a zero-dependency CLI that installs, SHA-256 locks, verifies, and security-scans skills across all major coding agents.

## Quick start

```bash
# List all available skills (or filter by category: ui, testing, swarm, systems)
npx github:rodyuzuriaga/swarm-skills list
npx github:rodyuzuriaga/swarm-skills list --category ui

# Install all 16 skills into all detected local agents
npx github:rodyuzuriaga/swarm-skills add --all

# Install an entire domain pack (e.g. all 4 UI audit skills or all 3 Playwright QA skills)
npx github:rodyuzuriaga/swarm-skills add --category ui --target cursor
npx github:rodyuzuriaga/swarm-skills add --category testing --target claude

# Install into the current repository instead of global user config
npx github:rodyuzuriaga/swarm-skills add --all --scope project --target antigravity

# Verify SHA-256 integrity of installed skills against swarm-skills.lock.json
npx github:rodyuzuriaga/swarm-skills verify

# Scan any third-party skill directory or AGENTS.md for hidden Unicode or prompt injection
npx github:rodyuzuriaga/swarm-skills scan ./path/to/skills

# Validate all bundled skills
npx github:rodyuzuriaga/swarm-skills doctor
```

## Skill catalog

| Skill | Category | Focus |
| :--- | :--- | :--- |
| `swarm-orchestration` | Swarm | Non-overlapping file ownership, isolated worktrees, deterministic worker briefs, coordinator merge gates |
| `agent-context-budget` | Swarm | Progressive disclosure in `SKILL.md` / `AGENTS.md`, frontmatter routing precision, parallel tool batching |
| `ui-craft-audit` | UI | 4px spacing grids, neutral surface hierarchy, hairline borders, sentence-case copy, tabular numerals |
| `ui-viewport-audit` | UI | Multi-viewport Playwright screenshot audits (`1440x900`, `1024x768`, `390x844`), overflow and clipping detection |
| `ui-design-tokens` | UI | Three-layer design tokens, WCAG 2.2 AA/AAA contrast ratios, focus-visible rings, typography discipline |
| `ui-state-completeness` | UI | Nine-state interactive audit (default, hover, focus, active, disabled, loading, empty, error, overflow) |
| `playwright-strict-e2e` | Testing | Accessibility-first locators, web-first assertions, zero `waitForTimeout`, cross-platform `webServer` configs |
| `playwright-deep-qa` | Testing | Zero-console-error guards, `page.route()` network mocking, binary download payload checks, trace diagnosis |
| `playwright-testable-ui` | Testing | Semantic HTML roles, ARIA state contracts, and durable `data-testid` conventions for React/Vue/Svelte |
| `rust-tauri-desktop` | Desktop | Standalone `custom-protocol` binaries, non-blocking `rfd` native file dialogs, WebView2 PDF/export pitfalls |
| `high-throughput-io` | Systems | `memmap2` zero-copy reads, SIMD `memchr` line indexing, Rayon parallel filtering, native Arrow/Parquet decoding |
| `perf-benchmark-audit` | Systems | Vite bundle reliability, safe debounce patterns, live latency telemetry, Rust `--release` profiling |
| `ble-embedded-bridge` | Embedded | Single-slot latest-state BLE overwrite queues, neutral-burst failsafes, brownout-safe power budgets |
| `release-hygiene` | DevOps | Clean git trees, `.gitignore` verification, `SHA256SUMS.txt` release integrity, GitHub Actions CI |
| `zero-dep-ts-lib` | TypeScript | Strict TypeScript configs, Web/Node/Edge runtime portability, clean `exports` surfaces, testable CLIs |
| `skill-security-check` | Security | Auditing third-party `SKILL.md`, `AGENTS.md`, and MCP configs for hidden Unicode smuggling and exfiltration |

## Supported agents

| Target flag | Agent | Global path | Project path |
| :--- | :--- | :--- | :--- |
| `antigravity` | Antigravity | `~/.gemini/config/skills/` | `.agent/skills/` |
| `claude` | Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| `cursor` | Cursor | `~/.cursor/skills/` | `.cursor/skills/` |
| `codex` | Codex CLI | `~/.codex/skills/` | `.codex/skills/` |
| `gemini` | Gemini CLI | `~/.gemini/skills/` | `.gemini/skills/` |

Use `--target auto` (default) to target all detected agents on your machine, or `--target all` to target all five.

## Local development

```bash
git clone https://github.com/rodyuzuriaga/swarm-skills.git
cd swarm-skills
npm install
npm run typecheck
npm run build
npm test
npm run doctor
```

## License

MIT. See [LICENSE](./LICENSE).
