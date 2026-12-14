import { describe, expect, it } from 'vitest';
import {
	formatTailwindV4Theme,
	generateTailwindScale,
	oklchToFormats,
	parseColorToOklch
} from './engine';

describe('OKLCH Color & Palette Engine', () => {
	it('round-trips HEX colors through OKLCH accurately', () => {
		const res = parseColorToOklch('#3b82f6');
		expect(res.ok).toBe(true);
		if (!res.ok) return;
		expect(res.value.hex).toBe('#3b82f6');
		expect(res.value.inSrgbGamut).toBe(true);
		expect(res.value.oklch.l).toBeGreaterThan(0.55);
		expect(res.value.oklch.l).toBeLessThan(0.68);
		expect(res.value.oklch.h).toBeGreaterThan(245);
		expect(res.value.oklch.h).toBeLessThan(270);
	});

	it('parses oklch(), rgb(), and hsl() strings', () => {
		const fromOklch = parseColorToOklch('oklch(62.3% 0.214 259.8)');
		expect(fromOklch.ok).toBe(true);

		const fromRgb = parseColorToOklch('rgb(16, 185, 129)');
		expect(fromRgb.ok).toBe(true);
		if (fromRgb.ok) expect(fromRgb.value.hex).toBe('#10b981');

		const fromHsl = parseColorToOklch('hsl(0 100% 50%)');
		expect(fromHsl.ok).toBe(true);
		if (fromHsl.ok) expect(fromHsl.value.hex).toBe('#ff0000');
	});

	it('detects out-of-sRGB-gamut OKLCH colors', () => {
		const wide = oklchToFormats(0.7, 0.35, 145);
		expect(wide.inSrgbGamut).toBe(false);
	});

	it('generates 11-step Tailwind v4 OKLCH scale and @theme block', () => {
		const shades = generateTailwindScale(0.2, 260);
		expect(shades).toHaveLength(11);
		expect(shades[0].step).toBe(50);
		expect(shades[10].step).toBe(950);
		expect(shades[0].l).toBeGreaterThan(shades[10].l);

		const css = formatTailwindV4Theme(shades, 'cobalt');
		expect(css).toContain('@theme {');
		expect(css).toContain('--color-cobalt-500: oklch(');
	});
});
