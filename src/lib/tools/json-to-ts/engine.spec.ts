import { describe, expect, it } from 'vitest';
import { jsonToTypeScript } from './engine';

describe('json-to-ts engine', () => {
	it('generates nested TypeScript interfaces with optional array item keys', () => {
		const res = jsonToTypeScript(
			JSON.stringify({
				id: 1,
				users: [{ name: 'Ada', admin: true }, { name: 'Grace' }]
			}),
			{ rootName: 'ApiResponse', exportTypes: true }
		);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value).toContain('export interface ApiResponse');
			expect(res.value).toContain('admin?: boolean;');
		}
	});
});
