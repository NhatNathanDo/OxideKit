import { checkInputSize, type ToolResult } from '../types';

export type HashAlgorithm = 'MD5' | 'SHA-1' | 'SHA-256' | 'SHA-512';

export interface HashDigestItem {
	algorithm: HashAlgorithm;
	digest: string;
	securityStatus: 'broken' | 'deprecated' | 'modern';
	securityNote: string;
}

// Pure RFC 1321 MD5 implementation (Web Crypto API intentionally excludes MD5)
function md5Bytes(input: Uint8Array): Uint8Array {
	const s = [
		7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9,
		14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21,
		6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
	];
	const K = new Uint32Array(64);
	for (let i = 0; i < 64; i++) {
		K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
	}

	const originalLen = input.length;
	const bitLen = originalLen * 8;
	const paddedLen = (((originalLen + 8) >> 6) + 1) * 64;
	const msg = new Uint8Array(paddedLen);
	msg.set(input);
	msg[originalLen] = 0x80;

	const view = new DataView(msg.buffer);
	view.setUint32(paddedLen - 8, bitLen >>> 0, true);
	view.setUint32(paddedLen - 4, Math.floor(bitLen / 0x100000000) >>> 0, true);

	let a0 = 0x67452301;
	let b0 = 0xefcdab89;
	let c0 = 0x98badcfe;
	let d0 = 0x10325476;

	const M = new Uint32Array(16);
	for (let offset = 0; offset < paddedLen; offset += 64) {
		for (let j = 0; j < 16; j++) {
			M[j] = view.getUint32(offset + j * 4, true);
		}
		let A = a0;
		let B = b0;
		let C = c0;
		let D = d0;

		for (let i = 0; i < 64; i++) {
			let F: number;
			let g: number;
			if (i < 16) {
				F = (B & C) | (~B & D);
				g = i;
			} else if (i < 32) {
				F = (D & B) | (~D & C);
				g = (5 * i + 1) % 16;
			} else if (i < 48) {
				F = B ^ C ^ D;
				g = (3 * i + 5) % 16;
			} else {
				F = C ^ (B | ~D);
				g = (7 * i) % 16;
			}
			const temp = D;
			D = C;
			C = B;
			const sum = (A + F + K[i] + M[g]) >>> 0;
			B = (B + ((sum << s[i]) | (sum >>> (32 - s[i])))) >>> 0;
			A = temp;
		}
		a0 = (a0 + A) >>> 0;
		b0 = (b0 + B) >>> 0;
		c0 = (c0 + C) >>> 0;
		d0 = (d0 + D) >>> 0;
	}

	const out = new Uint8Array(16);
	const outView = new DataView(out.buffer);
	outView.setUint32(0, a0, true);
	outView.setUint32(4, b0, true);
	outView.setUint32(8, c0, true);
	outView.setUint32(12, d0, true);
	return out;
}

function bytesToHex(bytes: Uint8Array, uppercase: boolean): string {
	let hex = '';
	for (const b of bytes) {
		hex += b.toString(16).padStart(2, '0');
	}
	return uppercase ? hex.toUpperCase() : hex;
}

async function computeWebCryptoHash(
	algorithm: 'SHA-1' | 'SHA-256' | 'SHA-512',
	bytes: Uint8Array
): Promise<Uint8Array> {
	if (!globalThis.crypto?.subtle) {
		throw new Error('Web Crypto API requires a secure context (HTTPS or localhost).');
	}
	const buffer = new ArrayBuffer(bytes.byteLength);
	new Uint8Array(buffer).set(bytes);
	const digest = await globalThis.crypto.subtle.digest(algorithm, buffer);
	return new Uint8Array(digest);
}

export async function generateAllHashes(
	input: string,
	uppercase = false
): Promise<ToolResult<HashDigestItem[]>> {
	if (!input) return { ok: true, value: [] };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	const bytes = new TextEncoder().encode(input);
	try {
		const md5 = md5Bytes(bytes);
		const [sha1, sha256, sha512] = await Promise.all([
			computeWebCryptoHash('SHA-1', bytes),
			computeWebCryptoHash('SHA-256', bytes),
			computeWebCryptoHash('SHA-512', bytes)
		]);

		return {
			ok: true,
			value: [
				{
					algorithm: 'MD5',
					digest: bytesToHex(md5, uppercase),
					securityStatus: 'broken',
					securityNote: 'Cryptographically broken — legacy checksums only; never use for passwords.'
				},
				{
					algorithm: 'SHA-1',
					digest: bytesToHex(sha1, uppercase),
					securityStatus: 'deprecated',
					securityNote: 'Deprecated due to collision attacks — legacy use only; not for passwords.'
				},
				{
					algorithm: 'SHA-256',
					digest: bytesToHex(sha256, uppercase),
					securityStatus: 'modern',
					securityNote:
						'Modern integrity digest (not a password KDF — use Argon2/bcrypt for passwords).'
				},
				{
					algorithm: 'SHA-512',
					digest: bytesToHex(sha512, uppercase),
					securityStatus: 'modern',
					securityNote:
						'Modern integrity digest (not a password KDF — use Argon2/bcrypt for passwords).'
				}
			]
		};
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : 'Hash generation failed'
		};
	}
}
