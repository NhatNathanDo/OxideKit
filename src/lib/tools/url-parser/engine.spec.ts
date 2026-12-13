import { describe, expect, it } from 'vitest';
import { parseUrlString } from './engine';

describe('url-parser engine', () => {
	it('parses URL components and decoded query params', () => {
		const res = parseUrlString('https://api.devspace.dev:8443/v1/items?q=hello%20world&page=2#top');
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.hostname).toBe('api.devspace.dev');
			expect(res.value.port).toBe('8443');
			expect(res.value.pathname).toBe('/v1/items');
			expect(res.value.hash).toBe('#top');
			expect(res.value.params).toEqual([
				{ key: 'q', value: 'hello world' },
				{ key: 'page', value: '2' }
			]);
		}
	});
});
