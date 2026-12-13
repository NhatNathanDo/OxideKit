import { describe, expect, it } from 'vitest';
import { parseJsonTree } from './engine';

describe('json-tree engine', () => {
	it('builds JSON tree with accurate JSONPath expressions', () => {
		const res = parseJsonTree('{"users":[{"email":"a@b.com"}]}');
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.path).toBe('$');
			expect(res.value.children?.[0].path).toBe('$.users');
			expect(res.value.children?.[0].children?.[0].children?.[0].path).toBe('$.users[0].email');
		}
	});
});
