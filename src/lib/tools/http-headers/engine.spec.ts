import { describe, expect, it } from 'vitest';
import { parseHttpHeaders } from './engine';

describe('http-headers engine', () => {
	it('parses raw headers and attaches developer hints', () => {
		const res = parseHttpHeaders(
			'HTTP/2 200 OK\nContent-Type: application/json\nCache-Control: no-store'
		);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value).toHaveLength(2);
			expect(res.value[1].hint).toContain('caching');
		}
	});
});
