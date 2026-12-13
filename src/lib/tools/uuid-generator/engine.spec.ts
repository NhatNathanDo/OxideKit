import { describe, expect, it } from 'vitest';
import { generateUuids } from './engine';

const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const UUID_V7_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('uuid-generator engine', () => {
	it('generates valid unique UUID v4 values', () => {
		const res = generateUuids({ version: 'v4', count: 10, uppercase: false, hyphens: true });
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value).toHaveLength(10);
			expect(new Set(res.value).size).toBe(10);
			for (const id of res.value) expect(id).toMatch(UUID_V4_RE);
		}
	});

	it('generates valid RFC 9562 UUID v7 values', () => {
		const res = generateUuids({ version: 'v7', count: 5, uppercase: false, hyphens: true });
		expect(res.ok).toBe(true);
		if (res.ok) {
			for (const id of res.value) expect(id).toMatch(UUID_V7_RE);
		}
	});

	it('supports uppercase and no-hyphens formatting', () => {
		const res = generateUuids({ version: 'v4', count: 1, uppercase: true, hyphens: false });
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value[0]).toMatch(/^[0-9A-F]{32}$/);
		}
	});

	it('rejects out-of-range quantities', () => {
		expect(generateUuids({ version: 'v4', count: 0, uppercase: false, hyphens: true }).ok).toBe(
			false
		);
		expect(generateUuids({ version: 'v4', count: 101, uppercase: false, hyphens: true }).ok).toBe(
			false
		);
	});
});
