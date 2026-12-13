# Technical Design Document (TDD): DevSpace MVP

- **Version:** 1.0
- **Derived From:** [`01-BRD.md`](./01-BRD.md), [`02-SRS.md`](./02-SRS.md)
- **Stack:** SvelteKit 3, Svelte 5 (Runes), TypeScript 6, Tailwind CSS 4, Vite 8, Vitest 5, `@sveltejs/adapter-vercel`

---

## 1. Architecture Overview

DevSpace uses a **Static Prerendered SPA** architecture:

- `src/routes/+layout.ts` exports `export const prerender = true;`, compiling every route (`/`, `/tools/*`, `/sitemap.xml`) into static HTML/assets served directly from Vercel Edge CDN with zero serverless runtime cost.
- Client-side navigation uses SvelteKit's router for instant `< 50ms` transitions between tools while keeping the sidebar, header, and theme state intact.

### Directory Layout

```text
src/
├── lib/
│   ├── registry/
│   │   └── tools.ts               # Typed single-source-of-truth Tool Registry & Categories
│   ├── stores/
│   │   └── theme.svelte.ts        # Reactive Light/Dark theme state (Svelte 5 runes)
│   ├── tools/                     # 100% pure TypeScript tool engines + co-located Vitest specs
│   │   ├── types.ts               # Shared ToolResult<T>, size guardrails
│   │   ├── json-formatter/        # engine.ts + engine.spec.ts
│   │   ├── json-diff/
│   │   ├── json-stringify/
│   │   ├── json-yaml/
│   │   ├── json-csv/
│   │   ├── jwt-decoder/
│   │   ├── base64/
│   │   ├── url-encoder/
│   │   ├── hash-generator/        # Pure TS MD5 + Web Crypto SHA-1/256/512
│   │   ├── uuid-generator/        # CSPRNG UUID v4 & v7
│   │   ├── text-diff/
│   │   ├── regex-tester/          # Pure matcher + Web Worker wrapper (2000ms timeout)
│   │   └── timestamp-converter/
│   └── components/
│       ├── layout/                # AppShell, Header, Sidebar, CommandPalette
│       ├── shared/                # ToolPageShell, CopyButton, SecurityBanner, ToolSeoSection
│       └── tools/                 # Svelte 5 interactive workspaces per tool
└── routes/
    ├── +layout.ts                 # export const prerender = true
    ├── +layout.svelte             # Global shell, theme, Ctrl/Cmd + K listener
    ├── +error.svelte              # Graceful fallback
    ├── +page.svelte               # Homepage / Dashboard
    ├── sitemap.xml/+server.ts     # Prerendered XML sitemap from Tool Registry
    └── tools/<slug>/+page.svelte  # Prerendered route per tool (route-split by Vite)
```

---

## 2. Key Technical Decisions

1. **Minimal Dependencies:** Only 3 runtime packages (`lucide-svelte`, `js-yaml`, `diff`). All other engines (JSON, CSV RFC 4180, JWT, Base64 UTF-8, URL, MD5, Web Crypto SHA, UUID v4/v7, Timestamp, Regex Worker) are pure TypeScript for maximum speed, auditability, and tiny bundle size.
2. **Route-Level Code Splitting:** Each tool page imports only its own engine and workspace component, so `js-yaml` and `diff` are never loaded on unrelated routes.
3. **ReDoS Worker Protocol:** `RegexTester` runs patterns in a dedicated module Web Worker (`new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })`). If no response arrives within `2000ms`, the main thread calls `worker.terminate()` and surfaces a safe timeout error.
4. **Fault Isolation:** Every tool workspace renders inside `<svelte:boundary>` with a one-click "Reset Tool" recovery fallback.
5. **Security Headers (`vercel.json`):** Enforce `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, and a strict `Content-Security-Policy`.
6. **Testing Strategy (Vitest TDD):** Every engine in `src/lib/tools/*` has a co-located `*.spec.ts` covering happy paths, options, empty/malformed/Unicode inputs, and security/privacy invariants.
