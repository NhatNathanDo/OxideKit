# OxideKit Specifications (Spec-Driven Development)

This directory is the **Single Source of Truth** for OxideKit's product, technical, and feature specifications.

## Spec-Driven Lifecycle

All work in OxideKit follows a strict **Spec → Test (TDD) → Implement → Verify** pipeline:

1. **[01-BRD.md](./01-BRD.md)** — Business Requirements Document _(Baseline v1.1 — SvelteKit + TypeScript)_
   - Defines product vision, scope, out-of-scope boundaries, `BR-*`, `FR-*`, `SEC-*`, `NFR-*`, 49-tool matrix, and MVP P0/P1/P2 priorities.
2. **`02-SRS.md`** — Software Requirements Specification _(Planned)_
   - Formalizes system behavior, data contracts, input/output schemas, error codes, and edge-case matrices for MVP.
3. **`03-TDD.md`** — Technical Design Document _(Planned)_
   - Defines SvelteKit 3 / Svelte 5 prerendered static architecture, typed Tool Registry contract, Vite route-level code-splitting, Web Worker ReDoS isolation, CSP headers, and Vitest testing architecture.
4. **`features/<tool-slug>.spec.md`** — Per-Tool Feature Specifications _(Created before each tool)_
   - Use [`features/_template.spec.md`](./features/_template.spec.md) for every new tool or core module (e.g., `command-palette.spec.md`, `json-formatter.spec.md`).

## Core Rules

- **No Code Without Spec:** Do not implement a feature or tool until its specification exists and maps to BRD requirement IDs (`BR-*`, `FR-*`, `SEC-*`, `NFR-*`).
- **Tests From Spec (TDD):** Derive Vitest unit tests directly from the spec's acceptance criteria and error scenarios before writing implementation code.
- **Privacy & Scope Guardrails:** Never introduce authentication, backend APIs, databases, or persistent storage of user tool inputs (see `01-BRD.md` Sections 13 & 16).
