import { describe, expect, it } from 'vitest';
import { processSvg } from './engine';

describe('svg-preview engine', () => {
	it('sanitizes XSS payloads, minifies SVG, and generates CSS data URI', () => {
		const res = processSvg(
			'<svg viewBox="0 0 24 24" onload="alert(1)"><script>evil()</script><circle cx="12" cy="12" r="10"/></svg>'
		);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.sanitized).not.toContain('<script>');
			expect(res.value.sanitized).not.toContain('onload');
			expect(res.value.dataUri).toContain('data:image/svg+xml,');
		}
	});
});
