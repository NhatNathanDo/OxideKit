# Feature Spec: Batch D — High-SEO & Modern Developer Utilities (7 Utilities)

## 1. Overview

Add 7 high-demand, high-SEO client-side developer utilities to OxideKit covering AI/LLM workflows, modern TypeScript validation, Tailwind v4 OKLCH color spaces, diagram rendering, JSON querying, HTTP security headers, and local browser image processing.

All 7 tools uphold `SEC-001` (100% client-side execution), `SEC-002` (zero browser storage persistence of user inputs/files/prompts), `SEC-003` (zero outbound transmission of user content), and `NFR-001` (route-isolated lazy loading for heavy renderers).

## 2. Tools & Functional Requirements

### 2.1. LLM Token Counter & Cost Calculator (`/token-counter`, category: `text-string`)

- **Engine:** `src/lib/tools/token-counter/engine.ts`
- **Operations:** Estimate BPE token counts locally for major LLM families (OpenAI GPT-4o / o3, Anthropic Claude, Google Gemini, Meta Llama), compute character/word/line counts, context window utilization percentages, and estimated input/output API costs across models.
- **Privacy (`SEC-001`, `SEC-002`):** Prompts are processed strictly in browser memory with zero network calls and zero persistence.

### 2.2. JSON → Zod Schema Generator (`/json-to-zod`, category: `json-data`)

- **Engine:** `src/lib/tools/json-to-zod/engine.ts`
- **Operations:** Parse JSON payloads and emit clean Zod schemas (`z.object`, `z.array`, `z.union`, `z.nullable`, `.optional()`), with optional semantic string refinements (`.email()`, `.url()`, `.uuid()`, `.datetime()`), configurable root schema name, `export` keyword toggle, and `export type ... = z.infer<typeof ...>` output.

### 2.3. OKLCH Color Converter & Palette Generator (`/oklch-converter`, category: `converters`)

- **Engine:** `src/lib/tools/oklch-converter/engine.ts`
- **Operations:** Exact bidirectional conversion between HEX, RGB, HSL, and OKLCH (`oklch(L C H)`) using sRGB ↔ Linear sRGB ↔ Oklab math, sRGB gamut clamping/warnings, and automatic 11-step Tailwind CSS v4 (`50`–`950`) `@theme` CSS variable palette generation.

### 2.4. Mermaid Live Preview & Export (`/mermaid-preview`, category: `converters`)

- **Engine:** `src/lib/tools/mermaid-preview/engine.ts` + dynamically imported `mermaid` (`securityLevel: 'strict'`)
- **Operations:** Live preview of Mermaid diagrams (Flowchart, Sequence, ER, State, Class, Gantt, Pie) with curated presets, diagram type detection, syntax error feedback, and one-click SVG / PNG export.
- **Bundle & Security:** `mermaid` is dynamically imported only on `/mermaid-preview` (0KB impact on other routes) and configured with `securityLevel: 'strict'` (XSS protection).

### 2.5. JSONPath Evaluator (`/jsonpath`, category: `json-data`)

- **Engine:** `src/lib/tools/jsonpath/engine.ts`
- **Operations:** Pure TypeScript JSONPath evaluator supporting root (`$`), dot & bracket property access, array indices (including negative), slices (`[start:end:step]`), wildcards (`*`), recursive descent (`..`), and filter predicates (`[?(@.price < 10 && @.active == true)]`). Outputs matched values as formatted JSON alongside normalized JSONPath strings.

### 2.6. CSP Builder & Analyzer (`/csp-generator`, category: `security`)

- **Engine:** `src/lib/tools/csp-generator/engine.ts`
- **Operations:** Build `Content-Security-Policy` headers from structured directives (with presets: Strict, Next.js/SvelteKit, Static Site), export as raw HTTP header, HTML `<meta>`, `vercel.json`, or Nginx config, and parse/audit existing CSP headers for security risks (`'unsafe-inline'`, `'unsafe-eval'`, wildcard `*`, `http:`, missing `object-src 'none'` / `base-uri`).

### 2.7. Local Image Converter & Compressor (`/image-converter`, category: `converters`)

- **Engine:** `src/lib/tools/image-converter/engine.ts` + Browser Canvas API
- **Operations:** Compute aspect-ratio-preserving target dimensions, validate image MIME/size limits, compute compression savings, and convert/compress images locally between PNG, JPEG, and WebP with configurable quality and max width/height. Images never leave the user's device.

## 3. Acceptance Criteria

- All 7 engines implemented as pure TypeScript modules with Vitest unit tests (`engine.spec.ts`) passing 100%.
- All 7 routes prerendered at root-level `/<slug>` inside `src/routes/(tools)/`, registered in `src/lib/registry/tools.ts` and `src/lib/registry/icons.ts`, included in `/sitemap.xml`, and documented in `README.md`.
- `npm test`, `npm run check`, `npm run lint`, and `npm run build` all pass with 0 errors.
