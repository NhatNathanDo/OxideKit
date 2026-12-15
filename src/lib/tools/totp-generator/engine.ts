import type { ToolResult } from '../types';

export type TotpAlgorithm = 'SHA-1' | 'SHA-256' | 'SHA-512';

export interface TotpConfig {
	secret: string;
	digits?: 6 | 8;
	period?: number;
	algorithm?: TotpAlgorithm;
}

export interface ParsedOtpAuthUri {
	label: string;
	issuer: string;
	secret: string;
	digits: 6 | 8;
	period: number;
	algorithm: TotpAlgorithm;
}

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function decodeBase32(input: string): ToolResult<Uint8Array> {
	const cleaned = input.toUpperCase().replace(/[\s=-]/g, '');
	if (!cleaned) return { ok: false, error: 'Enter a Base32 secret key.' };

	let bits = 0;
	let value = 0;
	const bytes: number[] = [];

	for (const ch of cleaned) {
		const idx = BASE32_ALPHABET.indexOf(ch);
		if (idx === -1) {
			return { ok: false, error: `Invalid Base32 character: "${ch}"` };
		}
		value = (value << 5) | idx;
		bits += 5;
		if (bits >= 8) {
			bytes.push((value >>> (bits - 8)) & 0xff);
			bits -= 8;
		}
	}

	return { ok: true, value: new Uint8Array(bytes) };
}

export function generateBase32Secret(byteLength = 20): string {
	const bytes = new Uint8Array(byteLength);
	crypto.getRandomValues(bytes);
	let bits = 0;
	let value = 0;
	let out = '';
	for (const b of bytes) {
		value = (value << 8) | b;
		bits += 8;
		while (bits >= 5) {
			out += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
			bits -= 5;
		}
	}
	if (bits > 0) {
		out += BASE32_ALPHABET[(value << (5 - bits)) & 31];
	}
	return out;
}

export function parseOtpAuthUri(uri: string): ToolResult<ParsedOtpAuthUri> {
	try {
		const url = new URL(uri.trim());
		if (url.protocol !== 'otpauth:' || url.hostname !== 'totp') {
			return { ok: false, error: 'URI must start with otpauth://totp/' };
		}
		const secret = url.searchParams.get('secret') ?? '';
		if (!secret) return { ok: false, error: 'Missing secret parameter in otpauth URI.' };

		const digitsParam = Number(url.searchParams.get('digits') ?? '6');
		const digits: 6 | 8 = digitsParam === 8 ? 8 : 6;
		const period = Math.max(
			10,
			Math.min(300, Number(url.searchParams.get('period') ?? '30') || 30)
		);
		const rawAlg = (url.searchParams.get('algorithm') ?? 'SHA1').toUpperCase();
		const algorithm: TotpAlgorithm =
			rawAlg === 'SHA256' || rawAlg === 'SHA-256'
				? 'SHA-256'
				: rawAlg === 'SHA512' || rawAlg === 'SHA-512'
					? 'SHA-512'
					: 'SHA-1';

		const label = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
		const issuer =
			url.searchParams.get('issuer') ?? (label.includes(':') ? label.split(':')[0] : '');

		return {
			ok: true,
			value: { label, issuer, secret, digits, period, algorithm }
		};
	} catch {
		return { ok: false, error: 'Invalid otpauth:// URI.' };
	}
}

export async function generateTotpCode(
	config: TotpConfig,
	nowMs = Date.now()
): Promise<ToolResult<{ code: string; remainingSeconds: number; period: number }>> {
	const decoded = decodeBase32(config.secret);
	if (!decoded.ok) return decoded;

	const digits = config.digits ?? 6;
	const period = Math.max(10, Math.min(300, Math.floor(config.period ?? 30)));
	const algorithm = config.algorithm ?? 'SHA-1';

	const epochSec = Math.floor(nowMs / 1000);
	const counter = Math.floor(epochSec / period);
	const remainingSeconds = period - (epochSec % period);

	const counterBytes = new Uint8Array(8);
	let tmp = counter;
	for (let i = 7; i >= 0; i--) {
		counterBytes[i] = tmp & 0xff;
		tmp = Math.floor(tmp / 256);
	}

	const keyBuf = new ArrayBuffer(decoded.value.byteLength);
	new Uint8Array(keyBuf).set(decoded.value);

	const key = await crypto.subtle.importKey(
		'raw',
		keyBuf,
		{ name: 'HMAC', hash: algorithm },
		false,
		['sign']
	);
	const hmacBuf = await crypto.subtle.sign('HMAC', key, counterBytes);
	const hmac = new Uint8Array(hmacBuf);

	const offset = hmac[hmac.length - 1] & 0x0f;
	const binary =
		((hmac[offset] & 0x7f) << 24) |
		((hmac[offset + 1] & 0xff) << 16) |
		((hmac[offset + 2] & 0xff) << 8) |
		(hmac[offset + 3] & 0xff);

	const otp = (binary % 10 ** digits).toString().padStart(digits, '0');
	return { ok: true, value: { code: otp, remainingSeconds, period } };
}
