import { checkInputSize, type ToolResult } from '../types';

export interface Base64Options {
	urlSafe: boolean;
}

export function encodeBase64(
	input: string,
	options: Base64Options = { urlSafe: false }
): ToolResult<string> {
	if (!input) return { ok: true, value: '' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	const bytes = new TextEncoder().encode(input);
	let binary = '';
	const chunkSize = 0x8000;
	for (let i = 0; i < bytes.length; i += chunkSize) {
		binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
	}

	let encoded = btoa(binary);
	if (options.urlSafe) {
		encoded = encoded.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
	}
	return { ok: true, value: encoded };
}

export function decodeBase64(input: string): ToolResult<string> {
	const cleaned = input.replace(/\s+/g, '');
	if (!cleaned) return { ok: true, value: '' };
	const sizeCheck = checkInputSize(cleaned);
	if (!sizeCheck.ok) return sizeCheck;

	if (!/^[A-Za-z0-9+/_-]*={0,2}$/.test(cleaned)) {
		return { ok: false, error: 'Invalid Base64 characters detected.' };
	}

	let normalized = cleaned.replaceAll('-', '+').replaceAll('_', '/');
	const remainder = normalized.length % 4;
	if (remainder === 1) {
		return { ok: false, error: 'Invalid Base64 string length.' };
	}
	if (remainder === 2) normalized += '==';
	else if (remainder === 3) normalized += '=';

	try {
		const binary = atob(normalized);
		const bytes = new Uint8Array(binary.length);
		for (let i = 0; i < binary.length; i++) {
			bytes[i] = binary.charCodeAt(i);
		}
		const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
		return { ok: true, value: decoded };
	} catch {
		return {
			ok: false,
			error: 'Could not decode Base64 to valid UTF-8 text (input may be malformed or binary).'
		};
	}
}
