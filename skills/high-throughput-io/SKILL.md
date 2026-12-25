---
name: high-throughput-io
description: Patterns for opening, indexing, filtering, and rendering multi-gigabyte CSV, TSV, JSONL, and Apache Parquet files using memmap2, SIMD memchr, Rayon, and virtualized UI grids.
category: systems
version: 1.0.0
tags: [rust, mmap, simd, parquet, rayon, virtualization]
---

# High-Throughput File I/O and Virtualized Data Grids

Use this skill when building data viewers, log analyzers, or local ETL tools that must handle multi-gigabyte files without freezing or exhausting RAM.

## Core Architecture Rules

### 1. Memory-Map Large Text Files Instead of Reading to Heap
Never call `std::fs::read_to_string` on user-supplied CSV or JSONL files. Map the file into virtual memory (`memmap2::Mmap`) and build a compact newline offset index using SIMD-accelerated `memchr::memchr_iter(b'\n', &mmap)`:

```rust
let file = std::fs::File::open(path)?;
let mmap = unsafe { memmap2::Mmap::map(&file)? };
let mut offsets = Vec::new();
for nl in memchr::memchr_iter(b'\n', &mmap) {
    let next = nl + 1;
    if next < mmap.len() && mmap[next] != b'\r' && mmap[next] != b'\n' {
        offsets.push(next);
    }
}
```

Parse only the visible slice (`offset..offset + limit`) on demand.

### 2. Multi-Core Filtering with Rayon
Run text, regex, and typed column predicate filters across row indices in parallel via `rayon::prelude::*`:
- Pre-compile `Regex` once outside the parallel loop.
- Store matching row indices in `Option<Vec<usize>>` rather than cloning row strings.
- Return exact query latency (`elapsed_ms`) alongside match counts so bottlenecks remain visible.

### 3. Native Columnar Decoding for Apache Parquet
Decode Parquet files directly in Rust using `parquet::arrow::arrow_reader::ParquetRecordBatchReaderBuilder` and `arrow_cast::display::ArrayFormatter`. Enable `snap`, `zstd`, `flate2`, and `lz4` compression features while disabling unnecessary default features to keep compile time and binary size bounded.

### 4. Strictly Virtualized Frontend Grids
Never mount more than ~60 DOM rows at once regardless of dataset size:
- Compute `visibleStart = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN)`.
- Render a single spacer container with `height: totalRows * ROW_HEIGHT` and position visible rows via `top: viewIndex * ROW_HEIGHT`.
- Align numeric columns right with `tabular-nums` (`font-variant-numeric: tabular-nums`).

## Verification Gate

- Unit test RFC-4180 quoted CSV parsing (embedded commas and escaped quotes `""`).
- Benchmark load and filter latency on at least 100,000 generated rows.
- Verify memory stays flat while scrolling from row 1 to the final row.
