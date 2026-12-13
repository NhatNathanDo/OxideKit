# OxideKit Engineering Rules & Spec-Driven Constitution

## 1. Source of Truth

- **BRD:** [`docs/specs/01-BRD.md`](./docs/specs/01-BRD.md) — Product scope, requirements (`BR-*`, `FR-*`, `SEC-*`, `NFR-*`), 49-tool matrix, and MVP P0/P1/P2 priorities.
- **Spec Directory:** [`docs/specs/`](./docs/specs/README.md) — Houses `01-BRD.md`, `02-SRS.md`, `03-TDD.md`, and per-tool `features/<slug>.spec.md`.

## 2. Technology Stack & Architecture Constraints

- **Framework:** SvelteKit 3 + Svelte 5 (runes syntax: `$state`, `$derived`, `$effect`, `$props`) + TypeScript + Tailwind CSS 4 + Vite 8.
- **Deployment:** Deployed on **Vercel** via `@sveltejs/adapter-vercel` with root `export const prerender = true` in `src/routes/+layout.ts` so every page is served as static HTML from Vercel Edge CDN (0 serverless function invocations).
- **Bundle Discipline:** Keep heavy tool parsers (YAML, diff, SQL, Prettier, etc.) isolated per route or dynamically imported so unrelated routes pay 0KB bundle cost. Prefer lightweight modular editors (e.g., CodeMirror 6) over heavy bundles (e.g., Monaco).
- **Fault Isolation:** Wrap tool workspaces in `<svelte:boundary>` (plus `+error.svelte` fallback) so a runtime error in one tool never crashes the app shell.

## 3. Spec-Driven Development Workflow

1. **No implementation without a spec:** Every core module or tool must have an approved spec in `docs/specs/` mapped to BRD requirement IDs before writing application code.
2. **Traceability:** Reference requirement IDs (`FR-xxx`, `SEC-xxx`, `NFR-xxx`) in specs and Vitest test descriptions.
3. **Scope Discipline:** Never implement Out-of-Scope items from `01-BRD.md` Section 16 (no auth, login, accounts, backend APIs, databases, cloud sync, saved snippets, persistent history, favorites, payments, or AI assistant).

## 4. Non-Negotiable Privacy & Security Invariants

- **100% Client-Side Processing:** Tool inputs and outputs must never be transmitted to any server or third-party service.
- **Zero Input Persistence:** Never write user tool inputs, outputs, JWTs, passwords, secrets, or API keys to `localStorage`, `sessionStorage`, IndexedDB, cookies, or URL query parameters.
- **Honest Cryptography & Disclaimers:**
  - Always distinguish Encoding, Hashing, Encryption, and Digital Signature Verification.
  - JWT Decoder must explicitly state it does **not** verify signatures.
  - Hash Generator must use Web Crypto API for SHA-1/256/512 and mark MD5/SHA-1 as legacy/broken (never for passwords).
  - UUID/Password generators must use CSPRNG (`crypto.randomUUID` / `crypto.getRandomValues`), never `Math.random()`.
- **Safe Execution:** Isolate Regex Tester in a Web Worker with a hard timeout (ReDoS protection). Sanitize any rendered HTML/Markdown strictly (XSS protection). Enforce input size guardrails.

## 5. Test-Driven Development (TDD with Vitest)

- **Pure Logic Separation:** Implement each tool's core transformation/validation logic as pure TypeScript modules under `src/lib/tools/<slug>/` decoupled from `.svelte` UI components.
- **TDD Cycle (Red → Green → Refactor):** Write failing Vitest unit tests (`*.spec.ts`) derived from the feature spec before implementing the tool engine.
- **Verification Commands:** Run `npm test`, `npm run check`, `npm run lint`, and `npm run build` before considering any task complete.

## 6. Available Project Skills

Check `.agents/skills/` for detailed runbooks:

- `spec-driven-dev` — Authoring SRS, TDD (Technical Design), and per-tool feature specs.
- `tdd-workflow` — Executing Red-Green-Refactor test-driven development with Vitest.
- `add-oxidekit-tool` — End-to-end checklist for adding a new OxideKit utility in SvelteKit.
