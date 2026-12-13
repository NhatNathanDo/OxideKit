import { SITE_URL, TOOLS } from '#lib/registry/tools';

export const prerender = true;

export function GET() {
	const urls = [`${SITE_URL}/`, ...TOOLS.map((tool) => `${SITE_URL}/tools/${tool.slug}`)];

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
	.map(
		(loc) => `  <url>
    <loc>${loc}</loc>
    <changefreq>weekly</changefreq>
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
