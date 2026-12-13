# DevSpace

> **One workspace. Every developer utility you need.**

A fast, zero-auth, 100% client-side developer toolkit built with **SvelteKit 3**, **Svelte 5 (Runes)**, **TypeScript**, **Tailwind CSS 4**, and **`bits-ui`**. Every tool runs locally in your browser — no backend, no database, no login, and no user data ever leaves your machine.

---

## Highlights

- **38 developer utilities** across 6 categories, all statically prerendered for instant edge delivery.
- **100% client-side privacy**: zero network calls for tool processing; Web Crypto API for hashing/HMAC/UUID/password generation; isolated Web Worker with 2s ReDoS timeout for regex evaluation.
- **Session-only draft cache**: inputs are preserved across `F5` refreshes via `sessionStorage` and automatically cleared when the tab closes (sensitive fields like JWT secrets and generated passwords are never cached).
- **Smart navigation**: `Cmd/Ctrl + K` global command palette, auto-expanding sidebar with session recents and instant filter, light & dark carbon theme.
- **Spec-Driven & TDD**: backed by full BRD, SRS, TDD specifications (`docs/specs/`) and Vitest unit tests for every tool engine.

---

## Included Tools (38)

### JSON & Data (9)

| Tool                    | Route                   | Description                                                            |
| :---------------------- | :---------------------- | :--------------------------------------------------------------------- |
| JSON Formatter          | `/tools/json-formatter` | Beautify, minify, sort keys, and validate JSON with line/column errors |
| JSON Diff               | `/tools/json-diff`      | Semantic comparison of two JSON documents                              |
| JSON Tree Viewer        | `/tools/json-tree`      | Interactive collapsible tree with one-click JSONPath & value copy      |
| JSON → TypeScript       | `/tools/json-to-ts`     | Generate TypeScript `interface` / `type` definitions from JSON         |
| JSON Stringify / Escape | `/tools/json-stringify` | Escape raw strings into JSON literals and unescape back                |
| JSON ↔ YAML             | `/tools/json-yaml`      | Bidirectional JSON and YAML conversion                                 |
| JSON ↔ CSV              | `/tools/json-csv`       | Convert arrays of objects to CSV and parse CSV back to JSON            |
| `.env` ↔ JSON           | `/tools/env-json`       | Convert `.env` key-value files to JSON and back                        |
| XML Formatter           | `/tools/xml-formatter`  | Pretty-print and minify XML documents                                  |

### Encoding & Tokens (5)

| Tool              | Route                      | Description                                                                               |
| :---------------- | :------------------------- | :---------------------------------------------------------------------------------------- |
| JWT Debugger      | `/tools/jwt-decoder`       | Decode JWT header/payload, inspect `exp`/`iat`/`nbf`, sign & verify HS256/384/512 locally |
| Base64            | `/tools/base64`            | UTF-8 safe Base64 and URL-safe Base64 encode/decode                                       |
| URL Encoder       | `/tools/url-encoder`       | `encodeURIComponent` / `encodeURI` encode and decode                                      |
| HTML Entities     | `/tools/html-entities`     | Encode and decode named and numeric HTML entities                                         |
| Unicode Inspector | `/tools/unicode-inspector` | Inspect code points (`U+XXXX`), UTF-8 bytes, escapes, and invisible characters            |

### Security & Crypto (3)

| Tool               | Route                       | Description                                                                   |
| :----------------- | :-------------------------- | :---------------------------------------------------------------------------- |
| Hash Generator     | `/tools/hash-generator`     | MD5, SHA-1, SHA-256, and SHA-512 hashes (Web Crypto API)                      |
| UUID Generator     | `/tools/uuid-generator`     | Bulk cryptographically random UUID v4 generation                              |
| Password Generator | `/tools/password-generator` | CSPRNG password generator with configurable length, charset, and entropy bits |

### Text & Regex (7)

| Tool             | Route                     | Description                                                                             |
| :--------------- | :------------------------ | :-------------------------------------------------------------------------------------- |
| Regex Tester     | `/tools/regex-tester`     | Live match highlights, capture groups, replacement preview, 2s ReDoS Web Worker timeout |
| Text Diff        | `/tools/text-diff`        | Line-by-line text comparison with unified diff highlighting                             |
| Case Converter   | `/tools/case-converter`   | `camelCase`, `PascalCase`, `snake_case`, `kebab-case`, `CONSTANT_CASE`, and more        |
| Text Counter     | `/tools/text-counter`     | Characters, words, sentences, lines, UTF-8 bytes, and reading time                      |
| Line Tools       | `/tools/line-tools`       | Sort, deduplicate, trim, reverse, and filter lines                                      |
| Markdown Preview | `/tools/markdown-preview` | Live GitHub-flavored Markdown preview with sanitized HTML output                        |
| Lorem Ipsum      | `/tools/lorem-generator`  | Generate placeholder paragraphs, sentences, or words                                    |

### Network & DevOps (7)

| Tool                 | Route                    | Description                                                                   |
| :------------------- | :----------------------- | :---------------------------------------------------------------------------- |
| URL Parser           | `/tools/url-parser`      | Break down protocol, host, path, hash, and query parameters                   |
| HTTP Status Codes    | `/tools/http-status`     | Searchable reference for 1xx–5xx HTTP status codes                            |
| HTTP Header Parser   | `/tools/http-headers`    | Parse raw HTTP headers with security header diagnostics                       |
| cURL Converter       | `/tools/curl-converter`  | Convert cURL commands into JavaScript `fetch`, Go, or PHP                     |
| User-Agent Parser    | `/tools/user-agent`      | Detect browser, engine, OS, and device type from User-Agent strings           |
| Chmod Calculator     | `/tools/chmod`           | Interactive Unix permissions matrix (octal, symbolic, `chmod` command)        |
| IPv4 CIDR Calculator | `/tools/cidr-calculator` | Subnet mask, network/broadcast address, usable host range, RFC 1918 detection |

### Converters & Media (7)

| Tool                    | Route                        | Description                                                                   |
| :---------------------- | :--------------------------- | :---------------------------------------------------------------------------- |
| Unix Timestamp          | `/tools/timestamp-converter` | Convert Unix seconds/milliseconds ↔ ISO-8601, UTC, local, and relative time   |
| Cron Parser             | `/tools/cron-parser`         | Human-readable cron explanation and upcoming execution schedule               |
| Color Converter         | `/tools/color-converter`     | Convert between HEX, RGB, and HSL with live swatch preview                    |
| Number Base             | `/tools/number-base`         | Convert arbitrary-precision integers between BIN, OCT, DEC, and HEX           |
| SQL Formatter           | `/tools/sql-formatter`       | Format SQL queries with dialect presets (Standard, PostgreSQL, MySQL, SQLite) |
| QR Code Generator       | `/tools/qr-code`             | Generate QR codes locally with ECC levels and PNG/SVG download                |
| SVG Preview & Optimizer | `/tools/svg-preview`         | Sanitized live SVG preview, minification, and byte savings report             |

---

## Tech Stack

- **Framework**: SvelteKit 3 + Svelte 5 (Runes)
- **Language**: TypeScript 6 (strict mode)
- **Styling**: Tailwind CSS 4 + pure-carbon custom theme
- **UI Primitives**: [`bits-ui`](https://bits-ui.com) + [`@lucide/svelte`](https://lucide.dev)
- **Testing**: Vitest 5 (77 unit tests across 38 test suites)
- **Deployment**: `@sveltejs/adapter-vercel` (fully statically prerendered)

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### Scripts

| Command           | Description                                          |
| :---------------- | :--------------------------------------------------- |
| `npm run dev`     | Start local Vite dev server                          |
| `npm test`        | Run Vitest unit test suite                           |
| `npm run check`   | Run `svelte-check` TypeScript & Svelte diagnostics   |
| `npm run lint`    | Run Prettier check + ESLint                          |
| `npm run format`  | Format codebase with Prettier                        |
| `npm run build`   | Build and statically prerender all routes for Vercel |
| `npm run preview` | Preview production build locally                     |

---

## Project Structure

```text
devspace/
├── docs/specs/                # BRD, SRS, TDD, and feature spec templates
├── .agents/skills/            # Spec-Driven, TDD, and tool-authoring skills
├── src/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── layout/        # Header, Smart Sidebar, CommandPalette
│   │   │   ├── shared/        # ToolPageShell, WorkbenchCard, CopyButton
│   │   │   ├── tools/         # Tool-specific sub-components
│   │   │   └── ui/            # bits-ui wrappers (Select, Switch, Tabs, Slider, ...)
│   │   ├── registry/          # Typed 38-tool registry, icons, search
│   │   ├── stores/            # Theme & sessionStorage draft cache
│   │   └── tools/<slug>/      # Pure TypeScript engine.ts + engine.spec.ts
│   └── routes/
│       ├── +layout.svelte     # Persistent app shell
│       ├── +page.svelte       # Tool catalog homepage
│       ├── +error.svelte      # Clean carbon 404/error page
│       ├── sitemap.xml/       # Prerendered XML sitemap
│       └── tools/<slug>/      # Prerendered tool workspaces
└── svelte.config.js           # Static prerender + Vercel adapter
```

---

## Deployment (Vercel)

This project uses `@sveltejs/adapter-vercel` with `export const prerender = true` enabled at the root layout. Push to GitHub and import the repository in Vercel — no environment variables, database, or serverless configuration required.

---

## License

MIT
