---
name: spec-driven-dev
description: >-
  Guides Spec-Driven Development (SDD) for OxideKit: drafting and maintaining
  SRS (02-SRS.md), Technical Design Document (03-TDD.md), and per-tool Feature
  Specs (docs/specs/features/<slug>.spec.md) traced to 01-BRD.md.
---

# Spec-Driven Development Skill (OxideKit)

Use this skill whenever designing a new document (`02-SRS.md`, `03-TDD.md`) or specifying a tool/module before writing code.

## Step 1: Verify Alignment Against the BRD

1. Read `docs/specs/01-BRD.md` for the relevant module or tool.
2. Confirm the item is **in scope** (check Section 15 for P0/P1/P2 priority and Section 16 Out of Scope).
3. Record all applicable requirement IDs (`BR-*`, `FR-*`, `SEC-*`, `NFR-*`).

## Step 2: Author the Specification

- **For System-Wide Specs:**
  - `docs/specs/02-SRS.md`: Formalize exact inputs, outputs, state transitions, error contracts, keyboard shortcuts, and acceptance criteria for all P0 modules.
  - `docs/specs/03-TDD.md`: Define SvelteKit 3 / Svelte 5 directory layout, prerendered static routing (`src/routes/+layout.ts`), typed Tool Registry schema, shared UI primitives, Vite code-splitting boundaries, Web Worker ReDoS protocol, CSP headers, and Vitest architecture.
- **For Per-Tool / Feature Specs:**
  - Copy `docs/specs/features/_template.spec.md` to `docs/specs/features/<slug>.spec.md`.
  - Define exact input/output contracts, configurable options, error scenarios, privacy/security disclaimers, SEO metadata, and a concrete **Vitest TDD Test Plan**.

## Step 3: Spec Quality Gate

Before handing off to implementation, verify the spec:

- [ ] Contains zero Out-of-Scope features (no auth, backend, DB, or persistent user input).
- [ ] Specifies exact error messages/behaviors for malformed, empty, Unicode, and oversized inputs.
- [ ] Defines measurable acceptance criteria directly translatable into Vitest tests.
- [ ] Keeps implementation lightweight and practical for a solo developer on Vercel static/prerender.
