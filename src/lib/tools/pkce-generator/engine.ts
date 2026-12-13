import type { ToolResult } from '../types';

export interface PkcePair {
	verifier: string;
	challengeS256: string;
	challengePlain: string;
	method: 'S256';
	verifierLength: number;
}

const VERIFIER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';

function toBase64Url(bytes: Uint8Array): string {
	let bin = '';
	for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
	return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function generateCodeVerifier(length = 64): string {
	const safeLen = Math.min(Math.max(Math.floor(length), 43), 128);
	const bytes = new Uint8Array(safeLen);
	crypto.getRandomValues(bytes);
	let out = '';
	for (let i = 0; i < safeLen; i++) {
		out += VERIFIER_CHARS[bytes[i] % VERIFIER_CHARS.length];
	}
	return out;
}

export async function derivePkceChallenge(verifier: string): Promise<ToolResult<PkcePair>> {
	const trimmed = verifier.trim();
	if (trimmed.length < 43 || trimmed.length > 128) {
		return {
			ok: false,
			error: 'RFC 7636 requires code_verifier length between 43 and 128 characters.'
		};
	}
	if (!/^[A-Za-z0-9\-._~]+$/.test(trimmed)) {
		return {
			ok: false,
			error: 'code_verifier may only contain unreserved URI characters (A-Z, a-z, 0-9, -, ., _, ~).'
		};
	}

	const digest = new Uint8Array(
		await crypto.subtle.digest('SHA-256', new TextEncoder().encode(trimmed))
	);
	return {
		ok: true,
		value: {
			verifier: trimmed,
			challengeS256: toBase64Url(digest),
			challengePlain: trimmed,
			method: 'S256',
			verifierLength: trimmed.length
		}
	};
}

export async function generatePkcePair(length = 64): Promise<PkcePair> {
	const verifier = generateCodeVerifier(length);
	const res = await derivePkceChallenge(verifier);
	if (!res.ok) throw new Error(res.error);
	return res.value;
}
