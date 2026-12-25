---
name: perf-benchmark-audit
description: Reproducible performance and bundle-size auditing for TypeScript frontends and Rust binaries covering Vite bundling strategies, query latency telemetry, and release binary size optimization.
category: systems
version: 1.0.0
tags: [performance, benchmark, vite, rust, bundle-size, profiling]
---

# Performance and Bundle-Size Audit

Use this skill before shipping a release to verify startup speed, interactive frame pacing, query latency, and artifact size.

## Frontend Performance Checks

1. **Bundle Reliability vs Code Splitting**:
   - Inspect `vite build` output sizes (raw and gzip).
   - For offline desktop WebViews and static GitHub Pages apps with heavy dynamic parsers (such as Mermaid diagram dialects), prefer `inlineDynamicImports: true` to eliminate broken lazy-chunk fetches across deployments.
2. **Debounce Heavy Re-Computations Safely**:
   - Debounce editor parsing or dataset filtering (80 ms to 150 ms) while ensuring state-reset side effects do not wipe user selection after switching documents or datasets.
3. **Surface Real Latency in UI**:
   - Measure actual execution time with `performance.now()` (or Rust `std::time::Instant`) and display exact milliseconds (`Indexed in 31.0 ms`, `Slice 0.10 ms`) in the status bar.

## Rust Release Optimization

- Always benchmark with `--release` (`cargo build --release`), never debug builds.
- Avoid cloning full dataset strings during filter passes; pass row indices (`Vec<usize>`) and slice on demand.
- Enable only the exact feature flags needed on heavy crates (such as `parquet` compression codecs) to avoid compiling unused dependencies.

## Verification Gate

- Record exact cold load time, filter latency on >= 25,000 rows, production bundle gzip size, and final binary MB before tagging a release.
