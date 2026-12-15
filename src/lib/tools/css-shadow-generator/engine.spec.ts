import { describe, expect, it } from 'vitest';
import { buildBoxShadowCss, buildGradientCss } from './engine';

describe('css-shadow-generator engine', () => {
	it('builds box-shadow CSS and Tailwind arbitrary classes', () => {
		const res = buildBoxShadowCss([
			{ x: 0, y: 10, blur: 25, spread: -5, color: '#000000', opacity: 0.2, inset: false }
		]);
		expect(res.cssRule).toBe('box-shadow: 0px 10px 25px -5px rgba(0, 0, 0, 0.2);');
		expect(res.tailwindClass).toContain('shadow-[');
	});

	it('builds linear and radial gradient CSS', () => {
		const res = buildGradientCss('linear', 135, [
			{ color: '#6366f1', position: 0 },
			{ color: '#ec4899', position: 100 }
		]);
		expect(res.cssRule).toBe('background: linear-gradient(135deg, #6366f1 0%, #ec4899 100%);');
	});
});
