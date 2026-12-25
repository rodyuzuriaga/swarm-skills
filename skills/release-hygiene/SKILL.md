---
name: release-hygiene
description: Pre-publish checklist for open-source repositories covering dead-file cleanup, gitignore verification, SHA-256 release checksums, GitHub Actions CI, and clean documentation.
category: devops
version: 1.0.0
tags: [git, release, ci, github-actions, security]
---

# Open-Source Release Hygiene

Use this skill before pushing an initial commit, tagging a version, or publishing binaries to GitHub Releases.

## Pre-Publish Audit Checklist

### 1. Clean Repository Tree
Before committing, verify that zero temporary, build, or proprietary files are tracked:
- Block `node_modules/`, `dist/`, `target/`, `*.exe`, `*.apk`, `*.msi`, `*.dmg`, `*.keystore`, `playwright-report/`, and `test-results/` in `.gitignore`.
- Remove unused template components, dead scratch scripts, and stray screenshots from the workspace.
- Run `git status` and review every tracked file path.

### 2. Verifiable Release Assets
Every published binary (`.exe`, `.apk`, `.dmg`, `.AppImage`) must ship alongside a `SHA256SUMS.txt` file generated from the exact uploaded artifact:

```powershell
$hash = (Get-FileHash -Path ".\target\release\app.exe" -Algorithm SHA256).Hash.ToLower()
"$hash  App-windows-x64.exe" | Out-File -FilePath "SHA256SUMS.txt" -Encoding ascii -NoNewline
```

### 3. Automated CI on Push and Pull Request
Include `.github/workflows/ci.yml` that runs on `ubuntu-latest`:
- Typechecking (`npm run typecheck`)
- Unit tests (`npm run test:unit`)
- Production build (`npm run build`)
- E2E tests (`npm run test:e2e`) or Rust checks (`cargo clippy -- -D warnings && cargo test`)

### 4. Technical Documentation Standards
- Keep `README.md` factual, structured, and concise: architecture table, exact prerequisites, reproducible build commands, and license link.
- Avoid exaggerated claims, promotional buzzwords, decorative emojis, and em-dashes.
- Use SHA-1 as the Git hash algorithm for new GitHub repositories until SHA-256 ecosystem support is universal across CI and tooling.

## Verification Gate

- `git status --ignored` shows no unintended artifacts staged.
- All CI checks pass on `main` after pushing.
- Release assets download cleanly and match `SHA256SUMS.txt`.
