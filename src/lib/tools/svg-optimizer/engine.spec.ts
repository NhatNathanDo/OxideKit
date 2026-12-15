import { describe, expect, it } from 'vitest';
import { optimizeSvg } from './engine';

describe('svg-optimizer engine', () => {
	it('strips XML declaration, comments, metadata, and reduces bytes', () => {
		const raw = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Created with Inkscape -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" viewBox="0 0 24.12345 24.12345">
  <metadata>author</metadata>
  <path d="M 1.23456 2.34567 L 10 10" />
</svg>`;
		const res = optimizeSvg(raw);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value).not.toContain('<?xml');
			expect(res.value).not.toContain('<!--');
			expect(res.value).not.toContain('<metadata>');
			expect(res.value).not.toContain('xmlns:inkscape');
			expect(res.value).toContain('24.12');
			expect(res.meta?.savedBytes).toBeGreaterThan(0);
		}
	});
});
