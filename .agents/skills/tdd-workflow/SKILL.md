---
name: tdd-workflow
description: >-
  Enforces Test-Driven Development (Red-Green-Refactor) using Vitest for OxideKit
  client-side tool engines, SvelteKit utilities, and privacy/security invariants.
---

# Test-Driven Development (TDD) Workflow (OxideKit)

Use this skill whenever implementing a tool engine, parser, validator, converter, or core utility.

## Mandatory Red → Green → Refactor Cycle

### 1. Red (Write Failing Tests First)

- Read the corresponding spec in `docs/specs/features/<slug>.spec.md` (and `docs/specs/01-BRD.md`).
- Create co-located Vitest unit tests (`src/lib/tools/<slug>/<slug>.spec.ts`) **before** writing implementation code.
- Every tool test suite MUST cover:
  1. **Happy paths** (standard representative inputs + exact expected outputs).
  2. **All configurable options** (e.g., indent 2/4/tab, sort keys, URL-safe Base64, regex flags).
  3. **Empty & whitespace inputs** (clean empty state, zero throws).
  4. **Malformed inputs** (actionable error messages, line/column info where supported).
  5. **Unicode & edge cases** (emojis, surrogate pairs, CRLF vs LF, special characters).
  6. **Security & privacy invariants** (e.g., ReDoS timeout, XSS sanitization, non-verification metadata on JWT decode, CSPRNG usage).
- Run `npm test` and confirm the new tests **fail** for the expected reason.

### 2. Green (Minimal Implementation)

- Implement clean, minimal pure TypeScript logic in `src/lib/tools/<slug>/` decoupled from `.svelte` components.
- Run `npm test` and confirm 100% pass.

### 3. Refactor (Clean & Verify)

- Simplify duplicated logic, tighten TypeScript types (no `any`), and avoid unnecessary dependencies.
- Run `npm test`, `npm run check`, `npm run lint`, and `npm run build` to verify zero regressions.
