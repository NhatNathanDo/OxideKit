import type { ToolResult } from '../types';

export interface BasicAuthEncoded {
	token: string;
	header: string;
	curl: string;
}

export interface BasicAuthDecoded {
	username: string;
	password: string;
}

function utf8ToBase64(str: string): string {
	const bytes = new TextEncoder().encode(str);
	let bin = '';
	for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
	return btoa(bin);
}

function base64ToUtf8(b64: string): string {
	const bin = atob(b64);
	const bytes = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
	return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}

export function encodeBasicAuth(username: string, password: string): BasicAuthEncoded {
	const token = utf8ToBase64(`${username}:${password}`);
	const header = `Authorization: Basic ${token}`;
	const curl = `curl -H "${header}" https://api.example.com/v1/resource`;
	return { token, header, curl };
}

export function decodeBasicAuth(input: string): ToolResult<BasicAuthDecoded> {
	const trimmed = input.trim();
	if (!trimmed) return { ok: false, error: 'Paste a Basic Auth header or Base64 token.' };

	const cleaned = trimmed
		.replace(/^authorization:\s*/i, '')
		.replace(/^basic\s+/i, '')
		.trim();

	if (!cleaned || !/^[A-Za-z0-9+/=]+$/.test(cleaned)) {
		return { ok: false, error: 'Invalid Base64 Basic Auth token.' };
	}

	try {
		const raw = base64ToUtf8(cleaned);
		const colon = raw.indexOf(':');
		if (colon === -1) {
			return { ok: false, error: 'Decoded payload does not contain a ":" separator (user:pass).' };
		}
		return {
			ok: true,
			value: {
				username: raw.slice(0, colon),
				password: raw.slice(colon + 1)
			}
		};
	} catch {
		return { ok: false, error: 'Failed to decode Base64 payload.' };
	}
}
