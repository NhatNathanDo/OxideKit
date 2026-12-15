import type { ToolResult } from '../types';

export type JwtHmacAlg = 'HS256' | 'HS384' | 'HS512';

export interface JwtClaimTime {
	raw: number;
	isoUtc: string;
	status?: 'expired' | 'active' | 'not-yet-valid';
}

export interface DecodedJwt {
	header: Record<string, unknown>;
	payload: Record<string, unknown>;
	signature: string;
	rawParts: [string, string, string];
	signatureVerified: false;
	claims: {
		exp?: JwtClaimTime;
		iat?: JwtClaimTime;
		nbf?: JwtClaimTime;
	};
}

function bytesToBase64Url(bytes: Uint8Array): string {
	let binary = '';
	for (const b of bytes) binary += String.fromCharCode(b);
	return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function utf8ToBase64Url(text: string): string {
	return bytesToBase64Url(new TextEncoder().encode(text));
}

function decodeBase64UrlToUtf8(segment: string): string {
	let base64 = segment.replaceAll('-', '+').replaceAll('_', '/');
	const pad = base64.length % 4;
	if (pad === 2) base64 += '==';
	else if (pad === 3) base64 += '=';
	else if (pad === 1) throw new Error('Invalid Base64URL length');

	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) {
		bytes[i] = binary.charCodeAt(i);
	}
	return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

const ALG_HASH_MAP: Record<JwtHmacAlg, 'SHA-256' | 'SHA-384' | 'SHA-512'> = {
	HS256: 'SHA-256',
	HS384: 'SHA-384',
	HS512: 'SHA-512'
};

async function signHmac(signingInput: string, secret: string, alg: JwtHmacAlg): Promise<string> {
	if (!globalThis.crypto?.subtle) {
		throw new Error('Web Crypto API requires HTTPS or localhost.');
	}
	const enc = new TextEncoder();
	const keyData = enc.encode(secret);
	const keyBuf = new ArrayBuffer(keyData.byteLength);
	new Uint8Array(keyBuf).set(keyData);

	const key = await globalThis.crypto.subtle.importKey(
		'raw',
		keyBuf,
		{ name: 'HMAC', hash: ALG_HASH_MAP[alg] },
		false,
		['sign']
	);

	const msgData = enc.encode(signingInput);
	const msgBuf = new ArrayBuffer(msgData.byteLength);
	new Uint8Array(msgBuf).set(msgData);

	const sig = await globalThis.crypto.subtle.sign('HMAC', key, msgBuf);
	return bytesToBase64Url(new Uint8Array(sig));
}

export function decodeJwt(input: string, nowMs = Date.now()): ToolResult<DecodedJwt> {
	const trimmed = input.trim().replace(/^Bearer\s+/i, '');
	if (!trimmed) {
		return { ok: false, error: 'Paste a JWT token to decode.' };
	}

	const parts = trimmed.split('.');
	if (parts.length === 5) {
		return {
			ok: false,
			error:
				'This appears to be a 5-part JWE (encrypted JWT). Encrypted payloads cannot be decoded without the decryption key.'
		};
	}

	if (parts.length !== 3) {
		return {
			ok: false,
			error: `Invalid JWT structure: expected 3 dot-separated segments, got ${parts.length}.`
		};
	}

	const [headerSeg, payloadSeg, signature] = parts;

	let header: Record<string, unknown>;
	try {
		const decoded: unknown = JSON.parse(decodeBase64UrlToUtf8(headerSeg));
		if (typeof decoded !== 'object' || decoded === null || Array.isArray(decoded)) {
			throw new Error('Header must be a JSON object');
		}
		header = decoded as Record<string, unknown>;
	} catch (err) {
		return {
			ok: false,
			error: `Invalid JWT header: ${err instanceof Error ? err.message : 'invalid Base64URL/JSON'}`
		};
	}

	let payload: Record<string, unknown>;
	try {
		const decoded: unknown = JSON.parse(decodeBase64UrlToUtf8(payloadSeg));
		if (typeof decoded !== 'object' || decoded === null || Array.isArray(decoded)) {
			throw new Error('Payload must be a JSON object');
		}
		payload = decoded as Record<string, unknown>;
	} catch (err) {
		return {
			ok: false,
			error: `Invalid JWT payload: ${err instanceof Error ? err.message : 'invalid Base64URL/JSON'}`
		};
	}

	const nowSec = Math.floor(nowMs / 1000);
	const claims: DecodedJwt['claims'] = {};

	if (typeof payload.exp === 'number' && Number.isFinite(payload.exp)) {
		claims.exp = {
			raw: payload.exp,
			isoUtc: new Date(payload.exp * 1000).toISOString(),
			status: payload.exp <= nowSec ? 'expired' : 'active'
		};
	}
	if (typeof payload.iat === 'number' && Number.isFinite(payload.iat)) {
		claims.iat = {
			raw: payload.iat,
			isoUtc: new Date(payload.iat * 1000).toISOString()
		};
	}
	if (typeof payload.nbf === 'number' && Number.isFinite(payload.nbf)) {
		claims.nbf = {
			raw: payload.nbf,
			isoUtc: new Date(payload.nbf * 1000).toISOString(),
			status: payload.nbf > nowSec ? 'not-yet-valid' : 'active'
		};
	}

	return {
		ok: true,
		value: {
			header,
			payload,
			signature,
			rawParts: [headerSeg, payloadSeg, signature],
			signatureVerified: false,
			claims
		}
	};
}

export async function encodeJwtHmac(
	headerJson: string,
	payloadJson: string,
	secret: string,
	alg: JwtHmacAlg = 'HS256'
): Promise<ToolResult<string>> {
	let headerObj: Record<string, unknown>;
	let payloadObj: Record<string, unknown>;

	try {
		const parsed: unknown = JSON.parse(headerJson);
		if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
			return { ok: false, error: 'Header must be a JSON object.' };
		}
		headerObj = { ...(parsed as Record<string, unknown>), alg };
	} catch (err) {
		return {
			ok: false,
			error: `Header JSON error: ${err instanceof Error ? err.message : 'invalid JSON'}`
		};
	}

	try {
		const parsed: unknown = JSON.parse(payloadJson);
		if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
			return { ok: false, error: 'Payload must be a JSON object.' };
		}
		payloadObj = parsed as Record<string, unknown>;
	} catch (err) {
		return {
			ok: false,
			error: `Payload JSON error: ${err instanceof Error ? err.message : 'invalid JSON'}`
		};
	}

	if (!secret) {
		return { ok: false, error: 'Enter a secret key to sign the JWT.' };
	}

	try {
		const headerSeg = utf8ToBase64Url(JSON.stringify(headerObj));
		const payloadSeg = utf8ToBase64Url(JSON.stringify(payloadObj));
		const sigSeg = await signHmac(`${headerSeg}.${payloadSeg}`, secret, alg);
		return { ok: true, value: `${headerSeg}.${payloadSeg}.${sigSeg}` };
	} catch (err) {
		return { ok: false, error: err instanceof Error ? err.message : 'Signing failed.' };
	}
}

export async function verifyJwtHmac(
	token: string,
	secret: string
): Promise<{ status: 'verified' | 'invalid' | 'unsupported'; alg?: string }> {
	const decoded = decodeJwt(token);
	if (!decoded.ok || !secret) return { status: 'invalid' };
	const alg = decoded.value.header.alg;
	if (alg !== 'HS256' && alg !== 'HS384' && alg !== 'HS512') {
		return { status: 'unsupported', alg: typeof alg === 'string' ? alg : undefined };
	}
	const [h, p, sig] = decoded.value.rawParts;
	const expected = await signHmac(`${h}.${p}`, secret, alg);
	return { status: expected === sig ? 'verified' : 'invalid', alg };
}

export interface JwtClaimItem {
	key: string;
	label: string;
	description: string;
	value: unknown;
	formattedValue: string;
	isRegistered: boolean;
	timeInfo?: JwtClaimTime;
}

const REGISTERED_CLAIMS: Record<string, { label: string; description: string }> = {
	iss: { label: 'Issuer', description: 'Principal that issued the JWT' },
	sub: { label: 'Subject', description: 'Subject (user or entity ID) of the JWT' },
	aud: { label: 'Audience', description: 'Intended recipient(s) of the JWT' },
	exp: { label: 'Expiration Time', description: 'Timestamp after which the JWT is expired' },
	nbf: { label: 'Not Before', description: 'Timestamp before which the JWT must not be accepted' },
	iat: { label: 'Issued At', description: 'Timestamp when the JWT was issued' },
	jti: { label: 'JWT ID', description: 'Unique identifier for the JWT' },
	azp: { label: 'Authorized Party', description: 'Party to which the ID Token was issued' },
	scope: { label: 'Scope', description: 'OAuth 2.0 scopes granted to the token' },
	sid: { label: 'Session ID', description: 'Session identifier' },
	auth_time: { label: 'Auth Time', description: 'Time when end-user authentication occurred' },
	nonce: {
		label: 'Nonce',
		description: 'Value used to associate a client session with an ID Token'
	},
	email: { label: 'Email', description: "End-user's email address" },
	email_verified: { label: 'Email Verified', description: 'Whether the email address is verified' },
	name: { label: 'Full Name', description: "End-user's full name" },
	given_name: { label: 'Given Name', description: "End-user's first name" },
	family_name: { label: 'Family Name', description: "End-user's last name" },
	nickname: { label: 'Nickname', description: "End-user's casual name" },
	picture: { label: 'Picture', description: 'URL of profile picture' },
	roles: { label: 'Roles', description: 'Assigned user roles' },
	permissions: { label: 'Permissions', description: 'Granted permissions' }
};

const TIME_CLAIM_KEYS = new Set(['exp', 'nbf', 'iat', 'auth_time', 'updated_at']);

const REGISTERED_HEADER_CLAIMS: Record<string, { label: string; description: string }> = {
	alg: { label: 'Algorithm', description: 'Cryptographic algorithm used to sign the JWT' },
	typ: { label: 'Type', description: 'Media type of the complete JWT (typically "JWT")' },
	kid: { label: 'Key ID', description: 'Hint indicating which key was used to secure the JWT' },
	jku: { label: 'JWK Set URL', description: 'URI referring to a set of JSON-encoded public keys' },
	jwk: { label: 'JSON Web Key', description: 'Public key corresponding to the key used to sign' },
	x5u: { label: 'X.509 URL', description: 'URI referring to an X.509 public key certificate' },
	x5c: { label: 'X.509 Certificate Chain', description: 'X.509 certificate chain' },
	x5t: {
		label: 'X.509 Thumbprint (SHA-1)',
		description: 'SHA-1 thumbprint of the X.509 certificate'
	},
	'x5t#S256': {
		label: 'X.509 Thumbprint (SHA-256)',
		description: 'SHA-256 thumbprint of the X.509 certificate'
	},
	cty: { label: 'Content Type', description: 'Media type of the secured content (payload)' },
	crit: {
		label: 'Critical',
		description: 'Header parameters that must be understood and processed'
	},
	enc: { label: 'Encryption Algorithm', description: 'Content encryption algorithm (JWE)' },
	zip: { label: 'Compression Algorithm', description: 'Compression algorithm applied to plaintext' }
};

export function getJwtHeaderClaimsBreakdown(header: Record<string, unknown>): JwtClaimItem[] {
	return Object.entries(header).map(([key, value]) => {
		const meta = REGISTERED_HEADER_CLAIMS[key];
		const formattedValue =
			typeof value === 'string'
				? value
				: value === null || typeof value !== 'object'
					? String(value)
					: JSON.stringify(value);

		return {
			key,
			label: meta?.label ?? key,
			description: meta?.description ?? 'Custom header parameter',
			value,
			formattedValue,
			isRegistered: Boolean(meta)
		};
	});
}

export function getJwtFieldTooltip(key: string): string | undefined {
	const meta = REGISTERED_HEADER_CLAIMS[key] ?? REGISTERED_CLAIMS[key];
	if (!meta) return undefined;
	return `${meta.label} (${meta.description.charAt(0).toLowerCase()}${meta.description.slice(1)})`;
}

export function formatEpochTooltip(seconds: number): string | undefined {
	if (!Number.isFinite(seconds) || seconds <= 0) return undefined;
	const d = new Date(seconds * 1000);
	if (Number.isNaN(d.getTime())) return undefined;
	return d.toString();
}

export function isJwtTimeClaimKey(key: string): boolean {
	return TIME_CLAIM_KEYS.has(key);
}

export function getJwtClaimsBreakdown(
	payload: Record<string, unknown>,
	nowMs = Date.now()
): JwtClaimItem[] {
	const nowSec = Math.floor(nowMs / 1000);
	return Object.entries(payload).map(([key, value]) => {
		const meta = REGISTERED_CLAIMS[key];
		let timeInfo: JwtClaimTime | undefined;
		if (TIME_CLAIM_KEYS.has(key) && typeof value === 'number' && Number.isFinite(value)) {
			const isoUtc = new Date(value * 1000).toISOString();
			let status: JwtClaimTime['status'];
			if (key === 'exp') status = value <= nowSec ? 'expired' : 'active';
			else if (key === 'nbf') status = value > nowSec ? 'not-yet-valid' : 'active';
			timeInfo = { raw: value, isoUtc, status };
		}

		const formattedValue =
			typeof value === 'string'
				? value
				: value === null || typeof value !== 'object'
					? String(value)
					: JSON.stringify(value);

		return {
			key,
			label: meta?.label ?? key,
			description: meta?.description ?? 'Custom claim',
			value,
			formattedValue,
			isRegistered: Boolean(meta),
			timeInfo
		};
	});
}

export type JwtVerificationKeyInput =
	| { format: 'secret'; key: string; encoding?: 'utf-8' | 'base64url' }
	| { format: 'jwk'; key: string }
	| { format: 'jwks'; key: string }
	| { format: 'pem'; key: string };

export interface JwtVerificationResult {
	status: 'empty' | 'verified' | 'invalid' | 'unsupported' | 'error';
	alg?: string;
	message?: string;
}

export function isAsymmetricJwtAlg(alg: unknown): boolean {
	return (
		typeof alg === 'string' &&
		(/^(RS|PS|ES)(256|384|512)$/.test(alg) || alg === 'Ed25519' || alg === 'EdDSA')
	);
}

function base64UrlToBytes(segment: string): Uint8Array {
	let base64 = segment.replaceAll('-', '+').replaceAll('_', '/');
	const pad = base64.length % 4;
	if (pad === 2) base64 += '==';
	else if (pad === 3) base64 += '=';
	else if (pad === 1) throw new Error('Invalid Base64URL length');

	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) {
		bytes[i] = binary.charCodeAt(i);
	}
	return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
	const buf = new ArrayBuffer(bytes.byteLength);
	new Uint8Array(buf).set(bytes);
	return buf;
}

function pemToSpkiBuffer(pem: string): ArrayBuffer {
	const cleaned = pem
		.replace(/-----BEGIN [^-]+-----/g, '')
		.replace(/-----END [^-]+-----/g, '')
		.replace(/\s+/g, '');
	if (!cleaned) throw new Error('Empty PEM key');
	const binary = atob(cleaned);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) {
		bytes[i] = binary.charCodeAt(i);
	}
	return bytes.buffer;
}

type AsymmetricImportParams =
	| { importAlg: RsaHashedImportParams; verifyAlg: AlgorithmIdentifier | RsaPssParams }
	| { importAlg: EcKeyImportParams; verifyAlg: EcdsaParams }
	| { importAlg: AlgorithmIdentifier; verifyAlg: AlgorithmIdentifier };

function getAsymmetricParams(alg: string): AsymmetricImportParams | null {
	if (alg === 'Ed25519' || alg === 'EdDSA') {
		return {
			importAlg: { name: 'Ed25519' },
			verifyAlg: { name: 'Ed25519' }
		};
	}
	const hashMap: Record<string, 'SHA-256' | 'SHA-384' | 'SHA-512'> = {
		'256': 'SHA-256',
		'384': 'SHA-384',
		'512': 'SHA-512'
	};
	const bits = alg.slice(2);
	const hash = hashMap[bits];
	if (!hash) return null;

	if (alg.startsWith('RS')) {
		return {
			importAlg: { name: 'RSASSA-PKCS1-v1_5', hash },
			verifyAlg: { name: 'RSASSA-PKCS1-v1_5' }
		};
	}
	if (alg.startsWith('PS')) {
		const saltLength = bits === '256' ? 32 : bits === '384' ? 48 : 64;
		return {
			importAlg: { name: 'RSA-PSS', hash },
			verifyAlg: { name: 'RSA-PSS', saltLength }
		};
	}
	if (alg.startsWith('ES')) {
		const namedCurve = bits === '256' ? 'P-256' : bits === '384' ? 'P-384' : 'P-521';
		return {
			importAlg: { name: 'ECDSA', namedCurve },
			verifyAlg: { name: 'ECDSA', hash }
		};
	}
	return null;
}

export async function verifyJwtSignature(
	token: string,
	keyInput: JwtVerificationKeyInput
): Promise<JwtVerificationResult> {
	const decoded = decodeJwt(token);
	if (!decoded.ok) return { status: 'error', message: decoded.error };

	const alg = typeof decoded.value.header.alg === 'string' ? decoded.value.header.alg : '';
	const kid = typeof decoded.value.header.kid === 'string' ? decoded.value.header.kid : undefined;

	if (!keyInput.key.trim()) {
		return { status: 'empty', alg };
	}

	if (!globalThis.crypto?.subtle) {
		return { status: 'error', alg, message: 'Web Crypto API requires HTTPS or localhost.' };
	}

	const [h, p, sigSeg] = decoded.value.rawParts;
	const signingData = toArrayBuffer(new TextEncoder().encode(`${h}.${p}`));

	// Symmetric HMAC verification
	if (alg === 'HS256' || alg === 'HS384' || alg === 'HS512') {
		if (keyInput.format !== 'secret') {
			return { status: 'unsupported', alg, message: `${alg} requires an HMAC secret.` };
		}
		try {
			const secretBytes =
				keyInput.encoding === 'base64url'
					? base64UrlToBytes(keyInput.key.trim())
					: new TextEncoder().encode(keyInput.key);
			const key = await globalThis.crypto.subtle.importKey(
				'raw',
				toArrayBuffer(secretBytes),
				{ name: 'HMAC', hash: ALG_HASH_MAP[alg] },
				false,
				['verify']
			);
			const sigBytes = base64UrlToBytes(sigSeg);
			const ok = await globalThis.crypto.subtle.verify(
				'HMAC',
				key,
				toArrayBuffer(sigBytes),
				signingData
			);
			return { status: ok ? 'verified' : 'invalid', alg };
		} catch (err) {
			return {
				status: 'error',
				alg,
				message: err instanceof Error ? err.message : 'HMAC verification failed.'
			};
		}
	}

	// Asymmetric RSA / RSA-PSS / ECDSA verification
	const asym = getAsymmetricParams(alg);
	if (!asym) {
		return { status: 'unsupported', alg, message: `Unsupported algorithm: ${alg || 'none'}` };
	}

	let sigBytes: Uint8Array;
	try {
		sigBytes = base64UrlToBytes(sigSeg);
	} catch {
		return { status: 'invalid', alg };
	}
	const sigBuf = toArrayBuffer(sigBytes);

	if (keyInput.format === 'pem') {
		try {
			const spki = pemToSpkiBuffer(keyInput.key);
			const cryptoKey = await globalThis.crypto.subtle.importKey(
				'spki',
				spki,
				asym.importAlg,
				false,
				['verify']
			);
			const ok = await globalThis.crypto.subtle.verify(
				asym.verifyAlg,
				cryptoKey,
				sigBuf,
				signingData
			);
			return { status: ok ? 'verified' : 'invalid', alg };
		} catch (err) {
			return {
				status: 'error',
				alg,
				message: err instanceof Error ? err.message : 'Invalid PEM public key.'
			};
		}
	}

	if (keyInput.format === 'jwk' || keyInput.format === 'jwks') {
		try {
			const parsed: unknown = JSON.parse(keyInput.key);
			if (typeof parsed !== 'object' || parsed === null) {
				return {
					status: 'error',
					alg,
					message: `${keyInput.format.toUpperCase()} must be a JSON object.`
				};
			}
			const record = parsed as Record<string, unknown>;
			let candidates: JsonWebKey[];

			if (keyInput.format === 'jwks') {
				if (!Array.isArray(record.keys)) {
					return { status: 'error', alg, message: 'JWKS must contain a "keys" array.' };
				}
				const all = record.keys.filter(
					(k): k is JsonWebKey & { kid?: string; alg?: string } =>
						typeof k === 'object' && k !== null
				);
				const matching = all.filter((k) => {
					const kidOk = !kid || k.kid === kid;
					const algOk = !k.alg || k.alg === alg;
					return kidOk && algOk;
				});
				if (matching.length === 0) {
					return {
						status: 'error',
						alg,
						message: `No key in the JWKS matches the "kid" and "alg" header values of the JWT (kid "${kid ?? ''}", alg "${alg}").`
					};
				}
				candidates = matching;
			} else if (Array.isArray(record.keys)) {
				const all = record.keys.filter(
					(k): k is JsonWebKey & { kid?: string } => typeof k === 'object' && k !== null
				);
				const byKid = kid ? all.filter((k) => k.kid === kid) : [];
				candidates = byKid.length > 0 ? byKid : all;
			} else {
				candidates = [record];
			}

			if (candidates.length === 0) {
				return { status: 'error', alg, message: 'No matching JWK found.' };
			}

			let lastErr: string | undefined;
			for (const candidate of candidates) {
				try {
					const cryptoKey = await globalThis.crypto.subtle.importKey(
						'jwk',
						candidate,
						asym.importAlg,
						false,
						['verify']
					);
					const ok = await globalThis.crypto.subtle.verify(
						asym.verifyAlg,
						cryptoKey,
						sigBuf,
						signingData
					);
					if (ok) return { status: 'verified', alg };
				} catch (err) {
					lastErr = err instanceof Error ? err.message : 'Invalid JWK';
				}
			}
			return lastErr && candidates.length === 1
				? { status: 'error', alg, message: lastErr }
				: { status: 'invalid', alg };
		} catch (err) {
			return {
				status: 'error',
				alg,
				message:
					err instanceof Error ? err.message : `Invalid ${keyInput.format.toUpperCase()} JSON.`
			};
		}
	}

	return { status: 'error', alg, message: `Public key (JWK, JWKS, or PEM) required for ${alg}.` };
}

export type JwtExampleAlg =
	| 'none'
	| 'HS256'
	| 'HS384'
	| 'HS512'
	| 'RS256'
	| 'RS384'
	| 'RS512'
	| 'ES256'
	| 'ES384'
	| 'ES512'
	| 'PS256'
	| 'PS384'
	| 'PS512'
	| 'Ed25519';

export interface JwtExampleResult {
	token: string;
	secret?: string;
	publicKey?: string;
	keyFormat?: 'jwk' | 'jwks' | 'pem';
}

export async function generateExampleJwt(
	alg: JwtExampleAlg,
	keyFormat: 'jwk' | 'jwks' | 'pem' = 'jwk'
): Promise<ToolResult<JwtExampleResult>> {
	const nowSec = Math.floor(Date.now() / 1000);
	const samplePayload = {
		sub: '1234567890',
		name: 'John Doe',
		admin: true,
		iat: nowSec,
		exp: nowSec + 3600
	};

	if (alg === 'none') {
		const h = utf8ToBase64Url(JSON.stringify({ alg: 'none', typ: 'JWT' }));
		const p = utf8ToBase64Url(JSON.stringify(samplePayload));
		return { ok: true, value: { token: `${h}.${p}.` } };
	}

	if (alg === 'HS256' || alg === 'HS384' || alg === 'HS512') {
		const secret = 'oxidekit-local-test-secret';
		const res = await encodeJwtHmac(
			JSON.stringify({ alg, typ: 'JWT' }),
			JSON.stringify(samplePayload),
			secret,
			alg
		);
		if (!res.ok) return res;
		return { ok: true, value: { token: res.value, secret } };
	}

	if (!globalThis.crypto?.subtle) {
		return { ok: false, error: 'Web Crypto API requires HTTPS or localhost.' };
	}

	const asym = getAsymmetricParams(alg);
	if (!asym) {
		return { ok: false, error: `Unsupported algorithm: ${alg}` };
	}

	try {
		const kid = 'oxidekit-example-key';
		const h = utf8ToBase64Url(JSON.stringify({ alg, typ: 'JWT', kid }));
		const p = utf8ToBase64Url(JSON.stringify(samplePayload));
		const signingData = toArrayBuffer(new TextEncoder().encode(`${h}.${p}`));

		let genParams: RsaHashedKeyGenParams | EcKeyGenParams | AlgorithmIdentifier;
		if (alg.startsWith('RS') || alg.startsWith('PS')) {
			genParams = {
				...(asym.importAlg as RsaHashedImportParams),
				modulusLength: 2048,
				publicExponent: new Uint8Array([1, 0, 1])
			};
		} else {
			genParams = asym.importAlg;
		}

		const kp = (await globalThis.crypto.subtle.generateKey(genParams, true, [
			'sign',
			'verify'
		])) as CryptoKeyPair;

		const sigBuf = await globalThis.crypto.subtle.sign(asym.verifyAlg, kp.privateKey, signingData);
		const sigSeg = bytesToBase64Url(new Uint8Array(sigBuf));
		const token = `${h}.${p}.${sigSeg}`;

		let publicKey: string;
		if (keyFormat === 'pem') {
			const spki = await globalThis.crypto.subtle.exportKey('spki', kp.publicKey);
			const bytes = new Uint8Array(spki);
			let bin = '';
			for (const b of bytes) bin += String.fromCharCode(b);
			const b64 = btoa(bin).replace(/(.{64})/g, '$1\n');
			publicKey = `-----BEGIN PUBLIC KEY-----\n${b64}\n-----END PUBLIC KEY-----`;
		} else {
			const jwk = await globalThis.crypto.subtle.exportKey('jwk', kp.publicKey);
			if (keyFormat === 'jwks') {
				publicKey = JSON.stringify({ keys: [{ ...jwk, kid, alg, use: 'sig' }] }, null, 2);
			} else {
				publicKey = JSON.stringify(jwk, null, 2);
			}
		}

		return { ok: true, value: { token, publicKey, keyFormat } };
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : `Could not generate ${alg} example.`
		};
	}
}
