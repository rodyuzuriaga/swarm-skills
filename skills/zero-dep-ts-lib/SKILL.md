---
name: zero-dep-ts-lib
description: Engineering guidelines for authoring lightweight, zero-dependency TypeScript libraries and CLIs that run cleanly across Node.js, browsers, WebView2, and Edge runtimes.
category: typescript
version: 1.0.0
tags: [typescript, npm, cli, zero-dependencies, library]
---

# Zero-Dependency TypeScript Libraries and CLIs

Use this skill when designing npm packages, browser utilities, or developer CLIs that should remain fast, auditable, and dependency-free.

## Design Rules

### 1. Strict Compiler Baseline
Enable strict mode and unused-symbol checks in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### 2. Runtime Portability
- For universal libraries, rely only on standard Web APIs (`Uint8Array`, `TextEncoder`, `Blob`, `URL`, `crypto.subtle`) so the package works identically in browsers, WebView2, Cloudflare Workers, Deno, Bun, and Node.js 20+.
- For Node.js CLIs, use `node:` prefixed built-in imports (`node:fs`, `node:path`, `node:os`, `node:url`) and parse flags cleanly without pulling in heavy CLI frameworks.

### 3. Clean Package Surface
In `package.json`:
- Set `"type": "module"` and explicit `"exports"` with `.d.ts` declarations.
- Whitelist published artifacts using `"files": ["dist", "README.md", "LICENSE"]` so tests and local configs never bloat the tarball.
- Keep `"dependencies"` empty whenever built-in APIs suffice.

### 4. Deterministic CLI Behavior
- Return explicit numeric exit codes (`0` on success, `1` on validation or usage errors).
- Support `--dry-run`, `--help`, and `--version`.
- Separate pure logic (`registry`, `installer`, `validator`) from `process.argv` entrypoints so every command can be unit-tested in-process without spawning slow child shells.

## Verification Gate

```bash
npm run typecheck
npm run build
npm test
```
