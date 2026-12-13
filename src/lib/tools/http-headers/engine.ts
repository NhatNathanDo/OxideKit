import type { ToolResult } from '../types';

export interface ParsedHeader {
	name: string;
	value: string;
	hint?: string;
}

const HEADER_HINTS: Record<string, string> = {
	'cache-control':
		'Controls browser and CDN caching directives (max-age, no-store, public/private).',
	'content-type': 'Media type and charset of the request/response body.',
	'content-security-policy':
		'Restricts allowed script, style, and resource origins to mitigate XSS.',
	authorization: 'Carries authentication credentials (Bearer JWT, Basic, API key).',
	'set-cookie': 'Instructs the browser to store a cookie (check HttpOnly, Secure, SameSite).',
	'access-control-allow-origin': 'CORS header specifying which origin may read the response.',
	'strict-transport-security': 'Enforces HTTPS connections for the domain (HSTS).',
	etag: 'Opaque version identifier used for conditional requests (If-None-Match).',
	'x-content-type-options': 'Prevents MIME-type sniffing when set to "nosniff".',
	'x-frame-options': 'Controls whether the page can be embedded in iframes (DENY/SAMEORIGIN).',
	'x-ratelimit-remaining': 'Remaining requests allowed in the current rate-limit window.',
	'user-agent': 'Identifies the client application, OS, and browser engine.',
	'referrer-policy': 'Controls how much referrer information is sent with requests.'
};

export function parseHttpHeaders(input: string): ToolResult<ParsedHeader[]> {
	if (!input.trim()) return { ok: true, value: [] };

	const headers: ParsedHeader[] = [];
	for (const rawLine of input.split(/\r?\n/)) {
		const line = rawLine.trim();
		if (!line || /^HTTP\/\d/i.test(line)) continue;
		const colon = line.indexOf(':');
		if (colon <= 0) {
			return { ok: false, error: `Invalid header line (missing ":"): "${line}"` };
		}
		const name = line.slice(0, colon).trim();
		const value = line.slice(colon + 1).trim();
		headers.push({ name, value, hint: HEADER_HINTS[name.toLowerCase()] });
	}
	return { ok: true, value: headers };
}
