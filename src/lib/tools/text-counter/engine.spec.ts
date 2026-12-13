import { describe, expect, it } from 'vitest';
import { analyzeText } from './engine';

describe('text-counter engine', () => {
	it('counts Unicode characters and UTF-8 bytes accurately', () => {
		const res = analyzeText('Hello 🚀\n\nSecond paragraph');
		expect(res.words).toBe(4);
		expect(res.lines).toBe(3);
		expect(res.paragraphs).toBe(2);
		expect(res.utf8Bytes).toBeGreaterThan(res.characters);
	});
});
