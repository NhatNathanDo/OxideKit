import { describe, expect, it } from 'vitest';
import { compareText } from './engine';

describe('text-diff engine', () => {
	it('computes added and removed lines accurately', () => {
		const res = compareText('line1\nline2\nline3\n', 'line1\nline2-edited\nline3\nline4\n');
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.identical).toBe(false);
			expect(res.value.removedCount).toBe(1);
			expect(res.value.addedCount).toBe(2);
		}
	});

	it('respects ignoreCase and ignoreWhitespace options', () => {
		const res = compareText('  Hello World \n', 'hello world\n', {
			ignoreWhitespace: true,
			ignoreCase: true
		});
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.identical).toBe(true);
		}
	});
});
