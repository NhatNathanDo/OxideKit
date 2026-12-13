import { describe, expect, it } from 'vitest';
import { processLines } from './engine';

describe('line-tools engine', () => {
	it('deduplicates, trims, removes blanks, and applies natural sort', () => {
		const res = processLines(' item10 \nitem2\nITEM2\n\nitem1', {
			deduplicate: true,
			caseSensitive: false,
			trim: true,
			removeEmpty: true,
			sort: 'natural'
		});
		expect(res.output).toBe('item1\nitem2\nitem10');
		expect(res.removedCount).toBe(2);
	});
});
