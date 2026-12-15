import { describe, expect, it } from 'vitest';
import { buildMarkdownTable } from './engine';

describe('markdown-table engine', () => {
	it('builds padded and aligned Markdown tables from CSV', () => {
		const csv = 'Name,Role,Score\nMaya,Admin,98\nLiam,Dev,85';
		const res = buildMarkdownTable(csv, { alignments: ['left', 'center', 'right'] });
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.columns).toBe(3);
			expect(res.value.rows).toBe(2);
			expect(res.value.markdown).toContain(':---:');
			expect(res.value.markdown).toContain('----:');
		}
	});
});
