# Software Requirements Specification (SRS): OxideKit MVP

- **Version:** 1.0
- **Derived From:** [`01-BRD.md`](./01-BRD.md) (v1.1)
- **Target Release:** Phase 1 — MVP (P0)

---

## 1. System Scope

OxideKit MVP delivers a statically prerendered, 100% client-side SvelteKit web application comprising:

- **Homepage / Dashboard (`/`)**: Product overview, privacy badge, quick search trigger, Popular Tools, Category navigation, and full active Tool Directory.
- **Global Command Palette (`Ctrl/Cmd + K`)**: Real-time multi-attribute search (`name`, `keywords`, `category`, `description`), `ArrowUp`/`ArrowDown`/`Enter`/`Escape` keyboard navigation.
- **13 Dedicated Tool Workspaces (`/tools/<slug>`)** covering all 15 P0 MVP candidate capabilities:
  1. `/tools/json-formatter` — JSON Formatter, Minifier & Validator
  2. `/tools/json-diff` — JSON Diff / Compare
  3. `/tools/json-stringify` — JSON Stringify / Parse & Escape / Unescape
  4. `/tools/json-yaml` — JSON ↔ YAML Converter
  5. `/tools/json-csv` — JSON ↔ CSV Converter
  6. `/tools/jwt-decoder` — JWT Decoder (with non-verification disclaimer & claim timestamp parsing)
  7. `/tools/base64` — Base64 Encode / Decode (UTF-8 & URL-safe)
  8. `/tools/url-encoder` — URL Encode / Decode (`encodeURIComponent` & `encodeURI`)
  9. `/tools/hash-generator` — Hash Generator (MD5, SHA-1, SHA-256, SHA-512)
  10. `/tools/uuid-generator` — UUID Generator (v4 & v7 via CSPRNG)
  11. `/tools/text-diff` — Text Diff / Compare
  12. `/tools/regex-tester` — Regex Tester (Web Worker isolated, 2,000ms ReDoS timeout)
  13. `/tools/timestamp-converter` — Unix Timestamp Converter

---

## 2. Standard Interaction & State Contracts

- **Transform Tools:** Side-by-side Input/Output editors on desktop (`>= 1024px`), stacked vertically on tablet/mobile. Real-time debounced processing (150ms) for inputs `<= 2MB`; above `2MB` warn user and require explicit button click; reject files `> 10MB`.
- **Error Contract:** Every pure tool engine returns a discriminated union:
  `type ToolResult<T> = { ok: true; value: T; meta?: Record<string, unknown> } | { ok: false; error: string; line?: number; column?: number }`
- **Empty State:** Empty/whitespace input returns a clean neutral empty state with zero error banners.
- **Copy Feedback:** Clicking Copy writes to `navigator.clipboard` and displays "Copied" state for 2,000ms.
- **Theme State:** Defaults to OS `prefers-color-scheme`; manual toggle updates `data-theme` / `.dark` class immediately without storing any tool data.

---

## 3. Privacy, Security & SEO Contracts

- **Zero Network Transmission (`SEC-001`):** 0 outbound requests containing user inputs.
- **Zero Input Persistence (`SEC-002`):** 0 bytes of tool input/output/tokens/secrets in `localStorage`, `sessionStorage`, IndexedDB, cookies, or URL query params.
- **ReDoS Isolation (`SEC-005`):** Regex Tester executes inside a dedicated Web Worker terminated after 2,000ms with a clear timeout message.
- **JWT & Crypto Disclaimers (`SEC-007`, `SEC-008`):** Non-dismissible signature non-verification notice in JWT Decoder; explicit algorithm status badges (Legacy/Broken vs. Modern; never for password hashing) in Hash Generator.
- **SEO (`NFR-010`):** Static HTML prerendering (`export const prerender = true`), unique `<title>`, `<meta name="description">`, canonical URL, Open Graph tags, `/sitemap.xml`, and `/robots.txt`.
