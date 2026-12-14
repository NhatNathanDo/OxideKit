import { describe, expect, it } from 'vitest';
import { getToolBySlug, searchTools, TOOL_CATEGORIES, TOOLS } from './tools';

describe('Tool Registry', () => {
	it('has unique slugs and valid category/related references', () => {
		const slugs = new Set(TOOLS.map((t) => t.slug));
		expect(slugs.size).toBe(TOOLS.length);

		const categoryIds = new Set(TOOL_CATEGORIES.map((c) => c.id));
		for (const tool of TOOLS) {
			expect(tool.route).toBe(`/${tool.slug}`);
			expect(categoryIds.has(tool.category)).toBe(true);
			for (const rel of tool.relatedSlugs) {
				expect(getToolBySlug(rel)).toBeDefined();
			}
		}
	});

	it('matches tools by keyword aliases (FR-007)', () => {
		expect(searchTools('epoch')[0]?.slug).toBe('timestamp-converter');
		expect(searchTools('pretty')[0]?.slug).toBe('json-formatter');
		expect(searchTools('sha256')[0]?.slug).toBe('hash-generator');
		expect(searchTools('bearer')[0]?.slug).toBe('jwt-decoder');
	});
});
