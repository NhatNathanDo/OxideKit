import { describe, expect, it } from 'vitest';
import { generateJsonSchema } from './engine';

describe('json-schema engine', () => {
	it('generates Draft 2020-12 schema with format detection', () => {
		const sample = JSON.stringify({
			id: '550e8400-e29b-41d4-a716-446655440000',
			email: 'dev@oxidekit.dev',
			createdAt: '2026-12-13T07:00:00Z',
			count: 42,
			tags: ['rust', 'svelte']
		});
		const res = generateJsonSchema(sample, { title: 'User' });
		expect(res.ok).toBe(true);
		if (res.ok) {
			const schema = JSON.parse(res.value) as {
				$schema: string;
				title: string;
				properties: {
					id: { format: string };
					email: { format: string };
					createdAt: { format: string };
					count: { type: string };
					tags: { items: { type: string } };
				};
			};
			expect(schema.$schema).toContain('2020-12');
			expect(schema.title).toBe('User');
			expect(schema.properties.id.format).toBe('uuid');
			expect(schema.properties.email.format).toBe('email');
			expect(schema.properties.createdAt.format).toBe('date-time');
			expect(schema.properties.count.type).toBe('integer');
			expect(schema.properties.tags.items.type).toBe('string');
		}
	});

	it('returns error for malformed JSON', () => {
		expect(generateJsonSchema('{bad').ok).toBe(false);
	});
});
