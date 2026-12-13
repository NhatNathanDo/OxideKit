import { describe, expect, it } from 'vitest';
import { compareJson } from './engine';

describe('json-diff engine', () => {
	it('treats reordered keys as identical when ignoreKeyOrder is true', () => {
		const res = compareJson('{"a":1,"b":2}', '{"b":2,"a":1}', { ignoreKeyOrder: true });
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.identical).toBe(true);
			expect(res.value.addedCount).toBe(0);
			expect(res.value.removedCount).toBe(0);
		}
	});

	it('detects added, removed, and modified values', () => {
		const res = compareJson('{"a":1,"b":"old"}', '{"a":1,"b":"new","c":true}', {
			ignoreKeyOrder: true
		});
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.identical).toBe(false);
			expect(res.value.addedCount).toBeGreaterThan(0);
			expect(res.value.removedCount).toBeGreaterThan(0);
		}
	});

	it('returns specific side error when JSON is malformed', () => {
		const res = compareJson('{"a":1}', '{broken}');
		expect(res.ok).toBe(false);
		if (!res.ok) {
			expect(res.error).toContain('Right JSON error');
		}
	});
});
