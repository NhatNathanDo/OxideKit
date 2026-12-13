import type { ToolResult } from '../types';

export type UuidVersion = 'v4' | 'v7';

export interface UuidOptions {
	version: UuidVersion;
	count: number;
	uppercase: boolean;
	hyphens: boolean;
}

function bytesToUuid(bytes: Uint8Array): string {
	const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
	return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

function generateUuidV4(): string {
	if (typeof globalThis.crypto?.randomUUID === 'function') {
		return globalThis.crypto.randomUUID();
	}
	const bytes = new Uint8Array(16);
	globalThis.crypto.getRandomValues(bytes);
	bytes[6] = (bytes[6] & 0x0f) | 0x40;
	bytes[8] = (bytes[8] & 0x3f) | 0x80;
	return bytesToUuid(bytes);
}

// RFC 9562 UUIDv7 (Unix timestamp ms in top 48 bits + CSPRNG random bits)
function generateUuidV7(): string {
	const bytes = new Uint8Array(16);
	globalThis.crypto.getRandomValues(bytes);
	const ts = BigInt(Date.now());
	bytes[0] = Number((ts >> 40n) & 0xffn);
	bytes[1] = Number((ts >> 32n) & 0xffn);
	bytes[2] = Number((ts >> 24n) & 0xffn);
	bytes[3] = Number((ts >> 16n) & 0xffn);
	bytes[4] = Number((ts >> 8n) & 0xffn);
	bytes[5] = Number(ts & 0xffn);
	bytes[6] = (bytes[6] & 0x0f) | 0x70;
	bytes[8] = (bytes[8] & 0x3f) | 0x80;
	return bytesToUuid(bytes);
}

export function generateUuids(
	options: UuidOptions = { version: 'v4', count: 5, uppercase: false, hyphens: true }
): ToolResult<string[]> {
	const count = Math.floor(options.count);
	if (!Number.isFinite(count) || count < 1 || count > 100) {
		return { ok: false, error: 'Quantity must be between 1 and 100.' };
	}

	const list: string[] = [];
	for (let i = 0; i < count; i++) {
		let id = options.version === 'v7' ? generateUuidV7() : generateUuidV4();
		if (!options.hyphens) id = id.replaceAll('-', '');
		if (options.uppercase) id = id.toUpperCase();
		list.push(id);
	}
	return { ok: true, value: list };
}
