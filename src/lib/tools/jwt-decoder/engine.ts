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
