import { describe, expect, it } from 'vitest';
import { calculateCssClamp, pxToRem, remToPx } from './engine';

describe('css-clamp engine', () => {
	it('computes fluid clamp() expression accurately', () => {
		const res = calculateCssClamp({
			minSizePx: 16,
			maxSizePx: 32,
			minViewportPx: 320,
			maxViewportPx: 1280,
			rootFontSizePx: 16
		});
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.css).toMatch(/^clamp\(1rem, .+, 2rem\)$/);
			expect(res.value.minRem).toBe('1rem');
			expect(res.value.maxRem).toBe('2rem');
		}
	});

	it('converts px and rem cleanly', () => {
		expect(pxToRem(24, 16)).toBe('1.5rem');
		expect(remToPx(1.5, 16)).toBe('24px');
	});

	it('rejects invalid viewport range', () => {
		expect(
			calculateCssClamp({
				minSizePx: 16,
				maxSizePx: 24,
				minViewportPx: 1200,
				maxViewportPx: 600,
				rootFontSizePx: 16
			}).ok
		).toBe(false);
	});
});
