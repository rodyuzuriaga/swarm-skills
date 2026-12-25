---
name: agent-context-budget
description: Techniques for structuring SKILL.md, AGENTS.md, and tool outputs to keep agent context windows compact, avoid token bloat, and preserve precision across long autonomous sessions.
category: swarm
version: 1.0.0
tags: [context, tokens, skills, agents, architecture]
---

# Agent Context Budget Engineering

Use this skill when authoring `SKILL.md` modules, repository `AGENTS.md` files, or long-running multi-agent workflows where context bloat degrades reasoning accuracy.

## Context Hygiene Rules

### 1. Progressive Disclosure Over Monolithic Prompts
- Keep the top-level `SKILL.md` focused on decision rules, hard constraints, and exact verification commands (ideally 40 to 150 lines).
- Move verbose lookup tables, protocol dumps, and reference schemas into `references/*.md` files that the agent reads only when needed.

### 2. High-Signal Frontmatter Descriptions
Agent routers select skills using only the YAML frontmatter `name` and `description`.
- State clearly **when to activate** and **what concrete artifact or problem** the skill solves.
- Keep descriptions between 80 and 260 characters; avoid generic adjectives.

### 3. Batch Independent Tool Calls
Every agent turn re-sends the full conversation history.
- Issue independent file reads, searches, and edits in parallel in a single turn.
- Chain dependent verification checks in one shell invocation (`typecheck`, `build`, `test`) rather than spending three separate turns.

### 4. Structured State Checkpoints
For long tasks, persist intermediate decisions, benchmarks, and file paths in a concise markdown checkpoint rather than repeating full command logs in prose.
