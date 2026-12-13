import { describe, expect, it } from 'vitest';
import { checkContrast } from './engine';

describe('contrast-checker engine', () => {
	it('computes 21:1 AAA for black on white', () => {
		const res = checkContrast('#000000', '#ffffff');
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.ratio).toBe(21);
			expect(res.value.aaaNormal).toBe(true);
			expect(res.value.grade).toBe('AAA');
		}
	});

	it('fails low-contrast color pairs', () => {
		const res = checkContrast('#999999', '#aaaaaa');
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.aaNormal).toBe(false);
			expect(res.value.grade).toBe('Fail');
		}
	});

	it('rejects malformed hex colors', () => {
		expect(checkContrast('not-a-color', '#fff').ok).toBe(false);
	});
});
