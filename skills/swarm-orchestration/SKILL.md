---
name: swarm-orchestration
description: Production patterns for decomposing complex repositories across parallel coding agents with non-overlapping file ownership, isolated worktrees, deterministic handoffs, and merge gates.
category: swarm
version: 1.0.0
tags: [swarm, multi-agent, orchestration, worktrees, verification]
---

# Multi-Agent Swarm Orchestration

Use this skill when coordinating multiple parallel coding agents on a shared codebase so workers never overwrite each other's files or leave partial integrations behind.

## Core Coordination Rules

### 1. Strict File-Ownership Partitioning
Before spawning parallel writers, assign explicit, non-overlapping directory or file ownership in every worker brief:
- Example: Worker A owns `src/engine/`, Worker B owns `src/components/`, Worker C owns `tests/` (read-only on `src/` until A and B report completion).
- Never let two agents edit the same shared entry file (such as `src/App.tsx` or `package.json`) concurrently; keep shared integration points owned by the coordinator.

### 2. Isolate Writers, Share Readers
- **Read-only researchers and auditors**: run in the inherited workspace with read-only tools.
- **Concurrent writers and builders**: run in isolated Git worktrees or shared clones so `cargo build`, `tsc`, and test runners do not contend on lockfiles or partial edits.

### 3. Deterministic Handoff Contract
Every worker brief must state four concrete items:
1. Exact scope and owned file paths.
2. Interface contract (types, CLI flags, or API endpoints) other workers depend on.
3. Local verification command the worker must pass before reporting back.
4. Expected summary output (changed files, verification exit codes, unresolved blockers).

### 4. Coordinator Merge Gate
After integrating worker branches into the main working tree, always run the full repository verification suite (`typecheck`, unit tests, E2E tests, linter) once across the combined state before committing.
