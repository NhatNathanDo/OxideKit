import type { ToolResult } from '../types';

export type HmacAlg = 'SHA-256' | 'SHA-384' | 'SHA-512';

const PBKDF2_ITERATIONS = 100_000;

function bytesToBase64(bytes: Uint8Array): string {
	let bin = '';
	for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
	return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
	const bin = atob(b64);
	const out = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
	return out;
}

function bytesToHex(bytes: Uint8Array): string {
	return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function deriveAesKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
	const rawKey = await crypto.subtle.importKey(
		'raw',
		new TextEncoder().encode(passphrase),
		'PBKDF2',
		false,
		['deriveKey']
	);
	return crypto.subtle.deriveKey(
		{
			name: 'PBKDF2',
			salt: salt as BufferSource,
			iterations: PBKDF2_ITERATIONS,
			hash: 'SHA-256'
		},
		rawKey,
		{ name: 'AES-GCM', length: 256 },
		false,
		['encrypt', 'decrypt']
	);
}

export async function encryptAesGcm(
	plaintext: string,
	passphrase: string
): Promise<ToolResult<string>> {
	if (!passphrase) return { ok: false, error: 'Enter a passphrase to derive the AES-256 key.' };
	try {
		const salt = crypto.getRandomValues(new Uint8Array(16));
		const iv = crypto.getRandomValues(new Uint8Array(12));
		const key = await deriveAesKey(passphrase, salt);
		const cipherBuf = await crypto.subtle.encrypt(
			{ name: 'AES-GCM', iv: iv as BufferSource },
			key,
			new TextEncoder().encode(plaintext)
		);
		const payload = `v1.${bytesToBase64(salt)}.${bytesToBase64(iv)}.${bytesToBase64(new Uint8Array(cipherBuf))}`;
		return { ok: true, value: payload };
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : 'AES-GCM encryption failed.'
		};
	}
}

export async function decryptAesGcm(
	payload: string,
	passphrase: string
): Promise<ToolResult<string>> {
	if (!passphrase) return { ok: false, error: 'Enter the passphrase used during encryption.' };
	const parts = payload.trim().split('.');
	if (parts.length !== 4 || parts[0] !== 'v1') {
		return {
			ok: false,
			error: 'Invalid ciphertext format. Expected "v1.<salt>.<iv>.<ciphertext>".'
		};
	}
	try {
		const salt = base64ToBytes(parts[1]);
		const iv = base64ToBytes(parts[2]);
		const cipher = base64ToBytes(parts[3]);
		const key = await deriveAesKey(passphrase, salt);
		const plainBuf = await crypto.subtle.decrypt(
			{ name: 'AES-GCM', iv: iv as BufferSource },
			key,
			cipher as BufferSource
		);
		return { ok: true, value: new TextDecoder().decode(plainBuf) };
	} catch {
		return {
			ok: false,
			error: 'Decryption failed — wrong passphrase or tampered ciphertext.'
		};
	}
}

export async function signHmac(
	message: string,
	secret: string,
	alg: HmacAlg = 'SHA-256'
): Promise<ToolResult<{ hex: string; base64: string }>> {
	if (!secret) return { ok: false, error: 'Enter a secret key to compute HMAC.' };
	try {
		const key = await crypto.subtle.importKey(
			'raw',
			new TextEncoder().encode(secret),
			{ name: 'HMAC', hash: alg },
			false,
			['sign']
		);
		const sig = new Uint8Array(
			await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message))
		);
		return {
			ok: true,
			value: {
				hex: bytesToHex(sig),
				base64: bytesToBase64(sig)
			}
		};
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : 'HMAC signing failed.'
		};
	}
}
