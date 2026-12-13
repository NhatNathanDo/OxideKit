export interface OgMetaInput {
	title: string;
	description: string;
	url: string;
	imageUrl: string;
	siteName: string;
	twitterHandle: string;
	cardType: 'summary_large_image' | 'summary';
	type: 'website' | 'article';
}

function escapeAttr(val: string): string {
	return val
		.replace(/&/g, '&amp;')
		.replace(/"/g, '&quot;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;');
}

export function generateOgMetaTags(input: OgMetaInput): string {
	const lines: string[] = [];
	const t = escapeAttr(input.title.trim());
	const d = escapeAttr(input.description.trim());
	const u = escapeAttr(input.url.trim());
	const img = escapeAttr(input.imageUrl.trim());
	const site = escapeAttr(input.siteName.trim());
	const handle = escapeAttr(input.twitterHandle.trim());

	if (t) lines.push(`<title>${t}</title>`);
	if (d) lines.push(`<meta name="description" content="${d}" />`);
	if (u) lines.push(`<link rel="canonical" href="${u}" />`);

	lines.push('');
	lines.push('<!-- Open Graph -->');
	lines.push(`<meta property="og:type" content="${input.type}" />`);
	if (site) lines.push(`<meta property="og:site_name" content="${site}" />`);
	if (t) lines.push(`<meta property="og:title" content="${t}" />`);
	if (d) lines.push(`<meta property="og:description" content="${d}" />`);
	if (u) lines.push(`<meta property="og:url" content="${u}" />`);
	if (img) lines.push(`<meta property="og:image" content="${img}" />`);

	lines.push('');
	lines.push('<!-- Twitter / X -->');
	lines.push(`<meta name="twitter:card" content="${input.cardType}" />`);
	if (handle) lines.push(`<meta name="twitter:site" content="${handle}" />`);
	if (t) lines.push(`<meta name="twitter:title" content="${t}" />`);
	if (d) lines.push(`<meta name="twitter:description" content="${d}" />`);
	if (img) lines.push(`<meta name="twitter:image" content="${img}" />`);

	return lines.join('\n').trim();
}
