# Feature Spec: Batch E — Developer Productivity, Security & Design Expansion (12 Utilities)

## 1. Overview

Add 12 client-side developer utilities to OxideKit across Security & Auth, Codegen, JSON & Data, Network/DevOps, Text, and Frontend/Media.

All 12 tools uphold `SEC-001` (100% client-side execution), `SEC-002` (zero browser storage persistence of user inputs, secrets, or generated private keys), and `SEC-003` (zero outbound transmission of user content).

## 2. Tools & Functional Requirements

1. **TOTP / 2FA Authenticator (`/totp-generator`, `security`)** — `src/lib/tools/totp-generator/engine.ts`: RFC 6238 TOTP generation (SHA-1/256/512) via Web Crypto HMAC, Base32 decoding, `otpauth://totp/` URI parsing, and time-step remaining seconds.
2. **RSA / ECDSA Keypair Generator (`/keypair-generator`, `security`)** — `src/lib/tools/keypair-generator/engine.ts`: Web Crypto `generateKey` for RSA-2048/4096, ECDSA P-256/P-384, and Ed25519, exporting SPKI/PKCS8 PEM, JWK, and JWKS.
3. **Webhook Signature Verifier (`/webhook-verifier`, `security`)** — `src/lib/tools/webhook-verifier/engine.ts`: Verify and sign HMAC-SHA256/SHA512 webhook payloads for GitHub, Stripe, Slack, and generic HMAC formats.
4. **JSON → Go / Rust / Python (`/json-to-model`, `codegen`)** — `src/lib/tools/json-to-model/engine.ts`: Convert JSON objects/arrays into Go structs, Rust serde structs, or Python Pydantic/dataclasses.
5. **Mock Data Generator (`/mock-data-generator`, `json-data`)** — `src/lib/tools/mock-data-generator/engine.ts`: CSPRNG-backed mock record generator exporting JSON, CSV, or SQL `INSERT`.
6. **Semver Range Tester (`/semver-tester`, `network-time`)** — `src/lib/tools/semver-tester/engine.ts`: Semantic version parser, comparator, range evaluator (`^`, `~`, `>=`, `<`, `x`, `*`), and version list sorter.
7. **`.gitignore` Generator (`/gitignore-generator`, `network-time`)** — `src/lib/tools/gitignore-generator/engine.ts`: Combine and deduplicate curated `.gitignore` templates across languages, frameworks, OS, and IDEs.
8. **SVG Optimizer (`/svg-optimizer`, `frontend-media`)** — `src/lib/tools/svg-optimizer/engine.ts`: Strip comments, XML declarations, metadata, editor attributes, collapse whitespace, and calculate byte savings.
9. **CSS Shadow & Gradient Builder (`/css-shadow-generator`, `frontend-media`)** — `src/lib/tools/css-shadow-generator/engine.ts`: Generate multi-layer CSS `box-shadow` and gradient CSS + Tailwind arbitrary classes.
10. **Favicon Pack Generator (`/favicon-generator`, `frontend-media`)** — `src/lib/tools/favicon-generator/engine.ts`: Generate `site.webmanifest` JSON, HTML `<link>` tags, and SVG monogram/emoji data URLs; export PNG sizes via Canvas API.
11. **Slug & Filename Sanitizer (`/slug-generator`, `text-string`)** — `src/lib/tools/slug-generator/engine.ts`: Transliterate Unicode/Vietnamese diacritics into clean URL slugs and safe filenames.
12. **Markdown Table Builder (`/markdown-table`, `text-string`)** — `src/lib/tools/markdown-table/engine.ts`: Convert CSV/TSV or structured grid data into aligned Markdown tables (`left`, `center`, `right`).

## 3. Acceptance Criteria

- Every engine has co-located Vitest unit tests (`engine.spec.ts`) passing 100%.
- All 12 tools are registered in `src/lib/registry/tools.ts` and `src/lib/registry/icons.ts`, with prerendered routes under `src/routes/(tools)/<slug>/+page.svelte`.
- `npm test`, `npm run check`, `npm run lint`, and `npm run build` pass with 0 errors.
