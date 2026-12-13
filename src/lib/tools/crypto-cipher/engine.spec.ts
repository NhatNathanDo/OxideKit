import { describe, expect, it } from 'vitest';
import { decryptAesGcm, encryptAesGcm, signHmac } from './engine';

describe('crypto-cipher engine', () => {
	it('encrypts and decrypts UTF-8 text with AES-256-GCM', async () => {
		const enc = await encryptAesGcm('hello oxidekit 🔐', 's3cr3t-pass');
		expect(enc.ok).toBe(true);
		if (enc.ok) {
			expect(enc.value.startsWith('v1.')).toBe(true);
			const dec = await decryptAesGcm(enc.value, 's3cr3t-pass');
			expect(dec).toEqual({ ok: true, value: 'hello oxidekit 🔐' });

			const wrong = await decryptAesGcm(enc.value, 'wrong-pass');
			expect(wrong.ok).toBe(false);
		}
	});

	it('computes deterministic HMAC-SHA256 hex & base64 signatures', async () => {
		const res = await signHmac('payload', 'webhook-secret', 'SHA-256');
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.hex).toHaveLength(64);
			expect(res.value.base64.length).toBeGreaterThan(20);
		}
	});
});
