import { describe, expect, it } from 'vitest';
import { decodeBasicAuth, encodeBasicAuth } from './engine';

describe('basic-auth engine', () => {
	it('encodes and decodes UTF-8 username:password including colons in password', () => {
		const enc = encodeBasicAuth('admin', 'p@ss:word:123');
		expect(enc.header).toMatch(/^Authorization: Basic [A-Za-z0-9+/=]+$/);
		const dec = decodeBasicAuth(enc.header);
		expect(dec).toEqual({
			ok: true,
			value: { username: 'admin', password: 'p@ss:word:123' }
		});
	});

	it('rejects malformed tokens', () => {
		expect(decodeBasicAuth('Basic @@@').ok).toBe(false);
	});
});
