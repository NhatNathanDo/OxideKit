import type { ToolResult } from '../types';

export interface PasswordOptions {
	length: number;
	uppercase: boolean;
	lowercase: boolean;
	digits: boolean;
	symbols: boolean;
	excludeAmbiguous: boolean;
	count: number;
}

export interface PasswordResult {
	passwords: string[];
	entropyBits: number;
	poolSize: number;
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{}|;:,.<>?';
const AMBIGUOUS = new Set(['0', 'O', 'o', '1', 'l', 'I', '|']);

function csprngIndex(max: number): number {
	const limit = Math.floor(0x100000000 / max) * max;
	const buf = new Uint32Array(1);
	let val: number;
	do {
		globalThis.crypto.getRandomValues(buf);
		val = buf[0];
	} while (val >= limit);
	return val % max;
}

export function generatePasswords(options: PasswordOptions): ToolResult<PasswordResult> {
	const length = Math.floor(options.length);
	const count = Math.floor(options.count);
	if (length < 4 || length > 128) {
		return { ok: false, error: 'Password length must be between 4 and 128.' };
	}
	if (count < 1 || count > 25) {
		return { ok: false, error: 'Count must be between 1 and 25.' };
	}

	let pool = '';
	if (options.uppercase) pool += UPPER;
	if (options.lowercase) pool += LOWER;
	if (options.digits) pool += DIGITS;
	if (options.symbols) pool += SYMBOLS;

	if (options.excludeAmbiguous) {
		pool = Array.from(pool)
			.filter((c) => !AMBIGUOUS.has(c))
			.join('');
	}

	if (pool.length === 0) {
		return { ok: false, error: 'Enable at least one character set.' };
	}

	const passwords: string[] = [];
	for (let c = 0; c < count; c++) {
		let pw = '';
		for (let i = 0; i < length; i++) {
			pw += pool[csprngIndex(pool.length)];
		}
		passwords.push(pw);
	}

	const entropyBits = Math.round(length * Math.log2(pool.length));
	return { ok: true, value: { passwords, entropyBits, poolSize: pool.length } };
}
