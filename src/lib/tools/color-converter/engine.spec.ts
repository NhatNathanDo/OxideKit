import { describe, expect, it } from 'vitest';
import { parseColor } from './engine';

describe('color-converter engine', () => {
	it('converts HEX, RGB, and HSL accurately with WCAG contrast ratios', () => {
		const res = parseColor('#3b82f6');
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.rgb).toBe('rgb(59, 130, 246)');
			expect(res.value.hsl).toBe('hsl(217, 91%, 60%)');
			expect(res.value.contrastWhite).toBeGreaterThan(3);
		}
	});
});
