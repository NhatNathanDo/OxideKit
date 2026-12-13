import { describe, expect, it } from 'vitest';
import { inspectUnicode } from './engine';

describe('unicode-inspector engine', () => {
	it('inspects ASCII, Vietnamese, and astral-plane emoji codepoints', () => {
		const res = inspectUnicode('A🚀');
		expect(res).toHaveLength(2);
		expect(res[0].codePoint).toBe('U+0041');
		expect(res[1].codePoint).toBe('U+1F680');
		expect(res[1].utf8Hex).toBe('F0 9F 9A 80');
		expect(res[1].jsEscape).toBe('\\u{1F680}');
	});
});
