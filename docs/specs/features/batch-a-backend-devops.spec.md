# Feature Spec: Batch A — Backend, Security & DevOps Tools (6 Utilities)

## 1. Overview

Expand OxideKit with 6 high-frequency backend, cryptography, and DevOps utilities running 100% client-side with zero network calls and zero server persistence.

## 2. Tools & Functional Requirements

### 2.1. TOML ↔ JSON / YAML (`/tools/toml-converter`, category: `json-data`)

- **Engine:** `src/lib/tools/toml-converter/engine.ts` (`smol-toml` + `js-yaml`)
- **Operations:** Convert between `toml`, `json`, and `yaml` in any direction (`convertFormat(input, from, to, indent)`).
- **Error Handling:** Return structured syntax error with line/column message on malformed input.

### 2.2. Docker Run → Docker Compose (`/tools/docker-compose`, category: `network-api`)

- **Engine:** `src/lib/tools/docker-compose/engine.ts` (zero-dep shell tokenizer + flag mapper)
- **Operations:** Parse `docker run` commands supporting `-p/--publish`, `-e/--env`, `--env-file`, `-v/--volume`, `--name`, `--restart`, `--network`, `-w/--workdir`, `-u/--user`, `--entrypoint`, `--hostname`, `-l/--label`, `--privileged`, `-d`, `-it`, image, and trailing command arguments.
- **Output:** Clean `docker-compose.yml` (`services:` block).

### 2.3. JSON Schema Generator (`/tools/json-schema`, category: `json-data`)

- **Engine:** `src/lib/tools/json-schema/engine.ts`
- **Operations:** Infer JSON Schema Draft 2020-12 (`$schema`, `type`, `properties`, `required`, `items`, `additionalProperties`) from sample JSON. Detect common string formats (`email`, `uri`, `uuid`, `date-time`, `date`, `ipv4`).

### 2.4. X.509 PEM Certificate Decoder (`/tools/x509-decoder`, category: `security`)

- **Engine:** `src/lib/tools/x509-decoder/engine.ts` (pure TS ASN.1 DER parser + Web Crypto SHA-256 fingerprint)
- **Operations:** Decode `-----BEGIN CERTIFICATE-----` PEM blocks locally; extract Version, Serial Number, Signature Algorithm, Issuer DN, Subject DN, Validity (`notBefore`, `notAfter`, expired/active status), Public Key algorithm, and Subject Alternative Names (SANs).
- **Privacy:** Runs 100% locally; no certificate upload.

### 2.5. ULID / NanoID / UUID v7 Generator (`/tools/id-generator`, category: `security`)

- **Engine:** `src/lib/tools/id-generator/engine.ts` (Web Crypto `crypto.getRandomValues`)
- **Operations:** Bulk generate (1–100) ULID (Crockford Base32, 48-bit ms timestamp + 80-bit random), RFC 9562 UUID v7 (48-bit ms timestamp + version/variant bits), and NanoID (configurable length 4–64 and alphabet). Include timestamp inspector for ULID & UUID v7.

### 2.6. AES-GCM & HMAC Workbench (`/tools/crypto-cipher`, category: `security`)

- **Engine:** `src/lib/tools/crypto-cipher/engine.ts` (Web Crypto API)
- **Operations:**
  - AES-256-GCM authenticated encryption/decryption using PBKDF2-SHA256 key derivation (100,000 iterations) with random 16-byte salt and 12-byte IV, encoded as versioned Base64 payload (`v1.<salt>.<iv>.<ciphertext>`).
  - HMAC-SHA256 / SHA384 / SHA512 signing and constant-time-style verification for webhook payloads.
- **Security & Privacy:** Never store passphrases, secrets, or plaintext in `sessionStorage` or `localStorage`.

## 3. Acceptance Criteria

- Every engine exports pure functions returning `ToolResult<T>` and passes Vitest unit tests (`engine.spec.ts`).
- All 6 routes prerender cleanly with `@sveltejs/adapter-vercel` and pass `svelte-check`, `eslint`, and `prettier`.
