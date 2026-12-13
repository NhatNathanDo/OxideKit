import type { ToolResult } from '../types';

export type IdKind = 'ulid' | 'uuidv7' | 'nanoid';

const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const DEFAULT_NANOID_ALPHABET =
	'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-';

export function generateUlid(timestampMs = Date.now()): string {
	let time = timestampMs;
	let timeChars = '';
	for (let i = 0; i < 10; i++) {
		timeChars = CROCKFORD[time % 32] + timeChars;
		time = Math.floor(time / 32);
	}
	const rand = new Uint8Array(16);
	crypto.getRandomValues(rand);
	let randChars = '';
	for (let i = 0; i < 16; i++) {
		randChars += CROCKFORD[rand[i] & 31];
	}
	return timeChars + randChars;
}

export function generateUuidV7(timestampMs = Date.now()): string {
	const bytes = new Uint8Array(16);
	crypto.getRandomValues(bytes);

	// 48-bit big-endian Unix ms timestamp
	let ts = BigInt(timestampMs);
	for (let i = 5; i >= 0; i--) {
		bytes[i] = Number(ts & 0xffn);
		ts >>= 8n;
	}
	// Version 7 (0111)
	bytes[6] = (bytes[6] & 0x0f) | 0x70;
	// Variant RFC 4122 (10xx)
	bytes[8] = (bytes[8] & 0x3f) | 0x80;

	const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
	return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generateNanoId(length = 21, alphabet = DEFAULT_NANOID_ALPHABET): string {
	const safeLen = Math.min(Math.max(Math.floor(length), 4), 128);
	const safeAlphabet = alphabet.length >= 2 ? alphabet : DEFAULT_NANOID_ALPHABET;
	const mask = (2 << Math.floor(Math.log2(safeAlphabet.length - 1))) - 1;
	const step = Math.ceil((1.6 * mask * safeLen) / safeAlphabet.length);
	let id = '';
	while (id.length < safeLen) {
		const bytes = new Uint8Array(step);
		crypto.getRandomValues(bytes);
		for (let i = 0; i < step && id.length < safeLen; i++) {
			const idx = bytes[i] & mask;
			if (idx < safeAlphabet.length) {
				id += safeAlphabet[idx];
			}
		}
	}
	return id;
}

export function generateBulkIds(
	kind: IdKind,
	count: number,
	options: { nanoLength?: number; nanoAlphabet?: string } = {}
): string[] {
	const safeCount = Math.min(Math.max(Math.floor(count), 1), 100);
	const out: string[] = [];
	for (let i = 0; i < safeCount; i++) {
		if (kind === 'ulid') out.push(generateUlid());
		else if (kind === 'uuidv7') out.push(generateUuidV7());
		else out.push(generateNanoId(options.nanoLength ?? 21, options.nanoAlphabet));
	}
	return out;
}

export function decodeIdTimestamp(
	id: string
): ToolResult<{ kind: 'ulid' | 'uuidv7'; iso: string; ms: number }> {
	const trimmed = id.trim();
	if (/^[0-9A-HJKMNP-TV-Z]{26}$/i.test(trimmed)) {
		const timePart = trimmed.slice(0, 10).toUpperCase();
		let ms = 0;
		for (const ch of timePart) {
			const idx = CROCKFORD.indexOf(ch);
			if (idx === -1) return { ok: false, error: 'Invalid Crockford Base32 character in ULID.' };
			ms = ms * 32 + idx;
		}
		return { ok: true, value: { kind: 'ulid', ms, iso: new Date(ms).toISOString() } };
	}

	const uuidMatch = trimmed.match(
		/^([0-9a-f]{8})-([0-9a-f]{4})-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
	);
	if (uuidMatch) {
		const ms = Number.parseInt(uuidMatch[1] + uuidMatch[2], 16);
		return { ok: true, value: { kind: 'uuidv7', ms, iso: new Date(ms).toISOString() } };
	}

	return {
		ok: false,
		error: 'Enter a valid 26-char ULID or RFC 9562 UUID v7 to extract its embedded timestamp.'
	};
}
