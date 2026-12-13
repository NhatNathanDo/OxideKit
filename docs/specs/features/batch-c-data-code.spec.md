# Feature Spec: Batch C — Data & Code Utilities (4 Utilities)

## 1. Overview

Add 4 everyday data transformation, encoding, HTTP auth, and global time utilities to OxideKit.

## 2. Tools & Functional Requirements

### 2.1. JSON / CSV → SQL INSERT & Markdown Table (`/tools/data-to-sql`, category: `json-data`)

- **Engine:** `src/lib/tools/data-to-sql/engine.ts`
- **Operations:** Accept JSON array of objects or CSV text; generate escaped SQL `INSERT INTO <table> (...) VALUES (...);` statements (PostgreSQL, MySQL, SQLite identifier quoting; single or batch insert) and GitHub-flavored Markdown tables.

### 2.2. Hex / Binary / ASCII Text Converter (`/tools/hex-binary`, category: `encoding`)

- **Engine:** `src/lib/tools/hex-binary/engine.ts`
- **Operations:** Convert UTF-8 text ↔ Hex string, Hex Dump (16 bytes/row with ASCII gutter), 8-bit Binary, and Decimal byte list.

### 2.3. HTTP Basic Auth Generator & Decoder (`/tools/basic-auth`, category: `network-api`)

- **Engine:** `src/lib/tools/basic-auth/engine.ts`
- **Operations:** Encode `username:password` (UTF-8 safe Base64) into `Authorization: Basic <token>` header and cURL snippet; decode `Basic <token>` header back into username and password.
- **Security & Privacy:** Never persist passwords in `sessionStorage` or `localStorage`.

### 2.4. Timezone & Epoch Matrix (`/tools/world-clock`, category: `converters`)

- **Engine:** `src/lib/tools/world-clock/engine.ts` (built-in `Intl.DateTimeFormat`)
- **Operations:** Format any Unix/ISO instant simultaneously across curated developer timezones (UTC, Local, Asia/Ho_Chi_Minh, Asia/Singapore, Asia/Tokyo, Europe/London, Europe/Berlin, America/New_York, America/Los_Angeles, Australia/Sydney) with UTC offset and day-diff indicator.

## 3. Acceptance Criteria

- Pure engines with Vitest unit tests (`engine.spec.ts`), zero external dependencies, 100% client-side, clean prerender build.
