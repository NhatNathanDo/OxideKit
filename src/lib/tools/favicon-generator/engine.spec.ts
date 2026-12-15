import { describe, expect, it } from 'vitest';
import { buildFaviconHtmlTags, buildTextFaviconSvg, buildWebManifest } from './engine';

describe('favicon-generator engine', () => {
	it('builds site.webmanifest, HTML link tags, and SVG monogram', () => {
		const manifest = JSON.parse(
			buildWebManifest({
				appName: 'OxideKit',
				shortName: 'Oxide',
				themeColor: '#09090b',
				backgroundColor: '#ffffff'
			})
		) as { name: string; icons: unknown[] };
		expect(manifest.name).toBe('OxideKit');
		expect(manifest.icons).toHaveLength(2);

		const html = buildFaviconHtmlTags('#09090b');
		expect(html).toContain('apple-touch-icon.png');
		expect(html).toContain('site.webmanifest');

		const svg = buildTextFaviconSvg('OK', '#111111', '#ffffff', 25);
		expect(svg).toContain('<svg');
		expect(svg).toContain('>OK</text>');
	});
});
