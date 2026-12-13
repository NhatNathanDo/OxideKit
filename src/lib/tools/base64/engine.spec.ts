import { describe, expect, it } from 'vitest';
import { decodeBase64, encodeBase64 } from './engine';

describe('base64 engine', () => {
	it('encodes and decodes UTF-8 strings including emojis and Vietnamese', () => {
		const original = 'Xin chào DevSpace 🚀 {"ok":true}';
		const enc = encodeBase64(original);
		expect(enc.ok).toBe(true);
		if (enc.ok) {
			const dec = decodeBase64(enc.value);
			expect(dec).toEqual({ ok: true, value: original });
		}
	});

	it('supports URL-safe Base64 without padding', () => {
		const enc = encodeBase64('subjects?_d=1>>>', { urlSafe: true });
		expect(enc.ok).toBe(true);
		if (enc.ok) {
			expect(enc.value).not.toMatch(/[+/=]/);
			expect(decodeBase64(enc.value)).toEqual({ ok: true, value: 'subjects?_d=1>>>' });
		}
	});

	it('rejects invalid Base64 characters cleanly', () => {
		expect(decodeBase64('@@@not-base64@@@').ok).toBe(false);
	});
});
