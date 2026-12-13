import { describe, expect, it } from 'vitest';
import { decodeUrl, encodeUrl } from './engine';

describe('url-encoder engine', () => {
	it('encodes component strings including reserved characters', () => {
		const res = encodeUrl('hello world & a=1/2', { mode: 'component', plusForSpace: false });
		expect(res).toEqual({ ok: true, value: 'hello%20world%20%26%20a%3D1%2F2' });
	});

	it('preserves URL structure in full-uri mode', () => {
		const res = encodeUrl('https://devspace.dev/search?q=hello world', {
			mode: 'full-uri',
			plusForSpace: false
		});
		expect(res).toEqual({ ok: true, value: 'https://devspace.dev/search?q=hello%20world' });
	});

	it('supports plus-for-space form encoding roundtrip', () => {
		const enc = encodeUrl('a b c', { mode: 'component', plusForSpace: true });
		expect(enc).toEqual({ ok: true, value: 'a+b+c' });
		expect(decodeUrl('a+b+c', { mode: 'component', plusForSpace: true })).toEqual({
			ok: true,
			value: 'a b c'
		});
	});

	it('returns clean error on malformed percent sequence', () => {
		expect(decodeUrl('%E0%A4%A').ok).toBe(false);
	});
});
