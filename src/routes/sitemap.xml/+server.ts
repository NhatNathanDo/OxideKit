import { SITE_URL, TOOLS } from '#lib/registry/tools';

export const prerender = true;

export function GET() {
	const lastmod = new Date().toISOString().split('T')[0];
	const entries = [
		{ loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'weekly' },
		...TOOLS.map((tool) => ({
			loc: `${SITE_URL}/tools/${tool.slug}`,
			priority: tool.popular ? '0.9' : '0.8',
			changefreq: 'monthly'
		}))
	];

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
	.map(
		(entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
	)
	.join('\n')}
</urlset>`;

	return new Response(body, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8'
		}
	});
}
