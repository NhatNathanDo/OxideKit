import { describe, expect, it } from 'vitest';
import { generateOgMetaTags } from './engine';

describe('og-meta engine', () => {
	it('generates escaped HTML, Open Graph, and Twitter Card tags', () => {
		const html = generateOgMetaTags({
			title: 'OxideKit — Fast "Local" Tools',
			description: '50+ client-side developer utilities.',
			url: 'https://oxidekit.vercel.app',
			imageUrl: 'https://oxidekit.vercel.app/og.png',
			siteName: 'OxideKit',
			twitterHandle: '@oxidekit',
			cardType: 'summary_large_image',
			type: 'website'
		});
		expect(html).toContain('&quot;Local&quot;');
		expect(html).toContain('property="og:title"');
		expect(html).toContain('name="twitter:card" content="summary_large_image"');
	});
});
