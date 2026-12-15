# OxideKit

> **One workspace. Every developer utility you need.** — Live at [oxidekit.vercel.app](https://oxidekit.vercel.app)

A fast, zero-auth, 100% client-side developer toolkit built with **SvelteKit 3**, **Svelte 5 (Runes)**, **TypeScript**, **Tailwind CSS 4**, and **`bits-ui`**. Every tool runs locally in your browser — no backend, no database, no login, and no user data ever leaves your machine.

---

## Highlights

- **72 developer utilities** across 7 balanced categories, all statically prerendered for instant edge delivery.
- **100% client-side privacy**: zero network calls for tool processing; Web Crypto API for AES-256-GCM, HMAC, TOTP, RSA/ECDSA/Ed25519 keypairs, PKCE, hashing, UUID/ULID/NanoID, and password generation; isolated Web Worker with 2s ReDoS timeout for regex evaluation.
- **Session-only draft cache**: non-sensitive inputs are preserved across `F5` refreshes via debounced `sessionStorage` and automatically cleared when the tab closes (secrets, passphrases, and credentials are never cached).
- **60fps Smart Navigation**: `Cmd/Ctrl + K` global command palette, collapsible desktop & mobile sidebar with session recents and instant filter, light & dark pure-carbon theme.
- **Spec-Driven & TDD**: backed by BRD, SRS, TDD, and feature specs (`docs/specs/`) and **164 Vitest unit tests** across 72 suites.

---

## Included Tools (72)

### JSON & Data (15)

| Tool                        | Route                  | Description                                                                                 |
| :-------------------------- | :--------------------- | :------------------------------------------------------------------------------------------ |
| JSON Formatter              | `/json-formatter`      | Beautify, compact, repair broken JSON, sort keys, filter, Tree/Code/Text view, and `Ln/Col` |
| JSON Diff                   | `/json-diff`           | Semantic comparison of two JSON documents                                                   |
| JSON Tree Viewer            | `/json-tree`           | Interactive collapsible tree with one-click JSONPath & value copy                           |
| JSON → TypeScript           | `/json-to-ts`          | Generate TypeScript `interface` / `type` definitions from JSON                              |
| JSON → Zod Schema           | `/json-to-zod`         | Generate Zod validation schemas and `z.infer` TypeScript types from JSON                    |
| JSONPath Evaluator          | `/jsonpath`            | Query and filter JSON with wildcards, slices, recursive descent, and filter predicates      |
| JSON Schema Generator       | `/json-schema`         | Infer Draft 2020-12 JSON Schema with email/UUID/URI/date-time detection                     |
| JSON Stringify / Escape     | `/json-stringify`      | Escape raw strings into JSON literals and deep-unstringify nested escaped JSON              |
| JSON ↔ YAML                 | `/json-yaml`           | Bidirectional JSON and YAML conversion                                                      |
| JSON ↔ CSV                  | `/json-csv`            | Convert arrays of objects to CSV and parse CSV back to JSON                                 |
| JSON / CSV → SQL & Markdown | `/data-to-sql`         | Convert JSON arrays or CSV into SQL `INSERT` statements and Markdown tables                 |
| Mock Data Generator         | `/mock-data-generator` | Generate CSPRNG fake datasets (UUID, name, email, date) as JSON, CSV, or SQL `INSERT`       |
| TOML ↔ JSON / YAML          | `/toml-converter`      | Bidirectional TOML, JSON, and YAML config conversion (`Cargo.toml`, `pyproject.toml`)       |
| `.env` ↔ JSON               | `/env-json`            | Convert `.env` key-value files to JSON and back                                             |
| XML Formatter               | `/xml-formatter`       | Pretty-print and minify XML documents                                                       |

### Code, Schema & SQL (1)

| Tool                      | Route            | Description                                                                                 |
| :------------------------ | :--------------- | :------------------------------------------------------------------------------------------ |
| JSON → Go / Rust / Python | `/json-to-model` | Convert JSON payloads into Go structs, Rust `serde` structs, or Python Pydantic/dataclasses |

### Encoding & Tokens (7)

| Tool                      | Route                | Description                                                                                |
| :------------------------ | :------------------- | :----------------------------------------------------------------------------------------- |
| JWT Debugger              | `/jwt-decoder`       | Colorized JWT editor, Header/Payload Claims Breakdown, hover tooltips, JWK/JWKS/PEM verify |
| Base64                    | `/base64`            | UTF-8 safe Base64 and URL-safe Base64 encode/decode                                        |
| Image ↔ Base64 / Data URI | `/image-base64`      | Encode images to Base64 Data URIs or decode Data URIs to preview & download                |
| Hex / Binary / ASCII      | `/hex-binary`        | Convert UTF-8 text ↔ Hex, 16-byte Hex Dump, 8-bit Binary, and Decimal bytes                |
| URL Encoder               | `/url-encoder`       | `encodeURIComponent` / `encodeURI` encode and decode                                       |
| HTML Entities             | `/html-entities`     | Encode and decode named and numeric HTML entities                                          |
| Unicode Inspector         | `/unicode-inspector` | Inspect code points (`U+XXXX`), UTF-8 bytes, escapes, and invisible characters             |

### Security & Crypto (12)

| Tool                          | Route                 | Description                                                                             |
| :---------------------------- | :-------------------- | :-------------------------------------------------------------------------------------- |
| Hash Generator                | `/hash-generator`     | MD5, SHA-1, SHA-256, and SHA-512 hashes (Web Crypto API)                                |
| AES-GCM & HMAC                | `/crypto-cipher`      | AES-256-GCM (PBKDF2) encryption/decryption and HMAC-SHA256/384/512 webhook signing      |
| TOTP / 2FA Authenticator      | `/totp-generator`     | Real-time 6/8-digit TOTP codes from Base32 secrets or `otpauth://` URIs                 |
| RSA / ECDSA Keypair Generator | `/keypair-generator`  | Generate RSA, ECDSA, and Ed25519 keypairs in PEM, JWK, and JWKS formats locally         |
| Webhook Signature Verifier    | `/webhook-verifier`   | Sign and verify HMAC webhook signatures for GitHub, Stripe, Slack, and generic APIs     |
| X.509 PEM Decoder             | `/x509-decoder`       | Inspect SSL/TLS PEM certificates, Subject/Issuer, SANs, expiry, and SHA-256 fingerprint |
| OAuth2 PKCE Generator         | `/pkce-generator`     | RFC 7636 `code_verifier` and `S256` `code_challenge` generator                          |
| ULID / NanoID / UUID v7       | `/id-generator`       | Sortable ULID, RFC 9562 UUID v7, custom NanoID generator + timestamp decoder            |
| UUID Generator                | `/uuid-generator`     | Bulk cryptographically random UUID v4 generation                                        |
| Password Generator            | `/password-generator` | CSPRNG password generator with configurable length, charset, and entropy bits           |
| Chmod Calculator              | `/chmod`              | Interactive Unix permissions matrix (octal, symbolic, `chmod` command)                  |
| CSP Builder & Analyzer        | `/csp-generator`      | Build `Content-Security-Policy` headers and audit existing CSP rules for XSS risks      |

### Text, Regex & AI (10)

| Tool                      | Route               | Description                                                                             |
| :------------------------ | :------------------ | :-------------------------------------------------------------------------------------- |
| Regex Tester              | `/regex-tester`     | Live match highlights, capture groups, replacement preview, 2s ReDoS Web Worker timeout |
| Text Diff                 | `/text-diff`        | Line-by-line text comparison with unified diff highlighting                             |
| Case Converter            | `/case-converter`   | `camelCase`, `PascalCase`, `snake_case`, `kebab-case`, `CONSTANT_CASE`, and more        |
| Text Counter              | `/text-counter`     | Characters, words, sentences, lines, UTF-8 bytes, and reading time                      |
| LLM Token Counter & Cost  | `/token-counter`    | Local BPE token counter and API cost estimator for GPT-4o, Claude, Gemini, and Llama    |
| Line Tools                | `/line-tools`       | Sort, deduplicate, trim, reverse, and filter lines                                      |
| Slug & Filename Sanitizer | `/slug-generator`   | Transliterate Unicode and Vietnamese text into clean URL slugs and safe filenames       |
| Markdown Preview          | `/markdown-preview` | Live GitHub-flavored Markdown preview with sanitized HTML output                        |
| Markdown Table Builder    | `/markdown-table`   | Convert CSV, TSV, or pipe-delimited rows into aligned Markdown tables                   |
| Lorem Ipsum               | `/lorem-generator`  | Generate placeholder paragraphs, sentences, or words                                    |

### Network & DevOps (12)

| Tool                      | Route                  | Description                                                                                    |
| :------------------------ | :--------------------- | :--------------------------------------------------------------------------------------------- |
| URL Parser                | `/url-parser`          | Break down protocol, host, path, hash, and query parameters                                    |
| HTTP Status Codes         | `/http-status`         | Searchable reference for 1xx–5xx HTTP status codes                                             |
| HTTP Header Parser        | `/http-headers`        | Parse raw HTTP headers with security header diagnostics                                        |
| HTTP Basic Auth           | `/basic-auth`          | Encode `user:pass` into `Authorization: Basic` + cURL or decode Basic tokens                   |
| cURL Converter            | `/curl-converter`      | Convert cURL commands into JavaScript `fetch`, Go, or PHP                                      |
| Docker Run → Compose      | `/docker-compose`      | Convert `docker run` CLI flags into clean `docker-compose.yml`                                 |
| `.gitignore` Generator    | `/gitignore-generator` | Combine and deduplicate `.gitignore` templates for Node, SvelteKit, Go, Rust, Python, and IDEs |
| Semver Range Tester       | `/semver-tester`       | Test semantic versions against `^`, `~`, and comparator ranges + version sorter                |
| Open Graph & Meta Preview | `/og-meta`             | Generate SEO/OG/Twitter Card `<meta>` tags with live social card preview                       |
| SQL Formatter             | `/sql-formatter`       | Format SQL queries with dialect presets (Standard, PostgreSQL, MySQL, SQLite)                  |
| IPv4 CIDR Calculator      | `/cidr-calculator`     | Subnet mask, network/broadcast address, usable host range, RFC 1918 detection                  |
| User-Agent Parser         | `/user-agent`          | Detect browser, engine, OS, and device type from User-Agent strings                            |

### Converters & Media (15)

| Tool                         | Route                   | Description                                                                          |
| :--------------------------- | :---------------------- | :----------------------------------------------------------------------------------- |
| Unix Timestamp               | `/timestamp-converter`  | Convert Unix seconds/milliseconds ↔ ISO-8601, UTC, local, and relative time          |
| World Clock & Timezones      | `/world-clock`          | Compare live or custom timestamps across UTC, Vietnam, US, EU, and APAC zones        |
| Cron Parser                  | `/cron-parser`          | Human-readable cron explanation and upcoming execution schedule                      |
| Color Converter              | `/color-converter`      | Convert between HEX, RGB, and HSL with live swatch preview                           |
| WCAG Contrast Checker        | `/contrast-checker`     | Check WCAG 2.1 AA/AAA color contrast ratios with live text preview                   |
| CSS `clamp()` & PX ↔ REM     | `/css-clamp`            | Fluid responsive `clamp()` calculator and quick PX ↔ REM converter                   |
| CSS Shadow & Gradient        | `/css-shadow-generator` | Visual multi-layer `box-shadow` and gradient builder with CSS & Tailwind output      |
| Number Base                  | `/number-base`          | Convert arbitrary-precision integers between BIN, OCT, DEC, and HEX                  |
| QR Code Generator            | `/qr-code`              | Generate QR codes locally with ECC levels and PNG/SVG download                       |
| SVG Preview & Data URI       | `/svg-preview`          | Sanitized live SVG preview, minification, and CSS Data URI export                    |
| SVG Optimizer                | `/svg-optimizer`        | Minify SVG markup by stripping metadata, comments, editor attributes, and precision  |
| OKLCH Color & Palette        | `/oklch-converter`      | Convert HEX/RGB/HSL ↔ OKLCH with sRGB gamut check and Tailwind v4 `@theme` scale     |
| Mermaid Live Preview         | `/mermaid-preview`      | Render Mermaid flowcharts, sequence, ER, and state diagrams locally + SVG/PNG export |
| Image Converter & Compressor | `/image-converter`      | Convert & compress PNG, JPEG, and WebP locally via Canvas API (zero uploads)         |
| Favicon Pack Generator       | `/favicon-generator`    | Generate 16–512px PNG favicons, HTML `<link>` tags, and `site.webmanifest` locally   |

---

## Tech Stack

- **Framework**: SvelteKit 3 + Svelte 5 (Runes)
- **Language**: TypeScript 6 (strict mode)
- **Styling**: Tailwind CSS 4 + pure-carbon custom theme
- **UI Primitives**: [`bits-ui`](https://bits-ui.com) + [`@lucide/svelte`](https://lucide.dev)
- **Testing**: Vitest 5 (**164 unit tests across 72 test suites**)
- **Deployment**: `@sveltejs/adapter-vercel` (74 statically prerendered routes)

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

## Deployment (Vercel)

This project uses `@sveltejs/adapter-vercel` with `export const prerender = true` enabled at the root layout. Push to GitHub and import the repository in Vercel — no environment variables, database, or serverless configuration required.

---

## License

MIT
