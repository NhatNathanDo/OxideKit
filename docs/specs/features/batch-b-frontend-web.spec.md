# Feature Spec: Batch B — Frontend & Web Utilities (5 Utilities)

## 1. Overview

Add 5 focused frontend, accessibility, CSS, media, and OAuth2 client-side utilities to OxideKit.

## 2. Tools & Functional Requirements

### 2.1. WCAG Contrast Checker (`/tools/contrast-checker`, category: `converters`)

- **Engine:** `src/lib/tools/contrast-checker/engine.ts`
- **Operations:** Parse `#RGB` / `#RRGGBB` colors, compute WCAG 2.1 relative luminance and contrast ratio (`1:1` to `21:1`), evaluate AA Normal (≥4.5), AA Large (≥3.0), AAA Normal (≥7.0), AAA Large (≥4.5), and provide live text preview + swap colors.

### 2.2. CSS `clamp()` & PX ↔ REM Calculator (`/tools/css-clamp`, category: `converters`)

- **Engine:** `src/lib/tools/css-clamp/engine.ts`
- **Operations:** Compute responsive fluid `clamp(minRem, interceptRem + slopeVw, maxRem)` from min/max viewport width (px), min/max font/spacing size (px), and root font size (default 16px). Include quick PX ↔ REM bidirectional table/converter.

### 2.3. Image ↔ Base64 / Data URI (`/tools/image-base64`, category: `encoding`)

- **Engine:** `src/lib/tools/image-base64/engine.ts`
- **Operations:** Parse & validate `data:image/*;base64,...` strings (extract MIME, byte size, raw Base64, CSS `url(...)`, HTML `<img>` snippet) and encode dropped/uploaded image files locally using `FileReader`.

### 2.4. Open Graph & Meta Tag Preview (`/tools/og-meta`, category: `network-api`)

- **Engine:** `src/lib/tools/og-meta/engine.ts`
- **Operations:** Generate escaped HTML `<title>`, `<meta name="description">`, Open Graph (`og:*`), and Twitter Card (`twitter:*`) tags from form fields, with live social card preview.

### 2.5. OAuth2 PKCE Generator (`/tools/pkce-generator`, category: `security`)

- **Engine:** `src/lib/tools/pkce-generator/engine.ts` (Web Crypto API)
- **Operations:** Generate RFC 7636 compliant `code_verifier` (43–128 URL-safe chars) and `code_challenge` (`S256` SHA-256 base64url without padding, plus `plain`), and verify a verifier against an existing challenge.
- **Security & Privacy:** Never persist verifiers in `sessionStorage` or `localStorage`.

## 3. Acceptance Criteria

- Pure engines with Vitest unit tests (`engine.spec.ts`), zero external dependencies, 100% client-side, clean prerender build.
