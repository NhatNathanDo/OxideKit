import { describe, expect, it } from 'vitest';
import { jsonToZod } from './engine';

describe('JSON to Zod Schema Engine', () => {
	it('generates Zod schema with semantic string formats and inferred type', () => {
		const json = JSON.stringify({
			id: '550e8400-e29b-41d4-a716-446655440000',
			email: 'maya@oxidekit.dev',
			website: 'https://oxidekit.vercel.app',
			createdAt: '2026-12-14T10:00:00Z',
			score: 98.5,
			count: 3,
			active: true
		});
		const res = jsonToZod(json, { rootName: 'UserSchema' });
		expect(res.ok).toBe(true);
		if (!res.ok) return;
		expect(res.value).toContain("import { z } from 'zod';");
		expect(res.value).toContain('export const UserSchema = z.object({');
		expect(res.value).toContain('id: z.string().uuid(),');
		expect(res.value).toContain('email: z.string().email(),');
		expect(res.value).toContain('website: z.string().url(),');
		expect(res.value).toContain('createdAt: z.string().datetime(),');
		expect(res.value).toContain('score: z.number(),');
		expect(res.value).toContain('count: z.number().int(),');
		expect(res.value).toContain('export type User = z.infer<typeof UserSchema>;');
	});

	it('marks missing keys in arrays of objects as optional and handles nulls', () => {
		const json = JSON.stringify([
			{ id: 1, nickname: 'dev' },
			{ id: 2, nickname: null, role: 'admin' }
		]);
		const res = jsonToZod(json, { inferFormats: false });
		expect(res.ok).toBe(true);
		if (!res.ok) return;
		expect(res.value).toContain('nickname: z.string().nullable(),');
		expect(res.value).toContain('role: z.string().optional(),');
	});

	it('returns an error for invalid JSON', () => {
		const res = jsonToZod('{ broken: json }');
		expect(res.ok).toBe(false);
	});
});
