import type { ToolResult } from '../types';

export interface ParsedUrl {
	href: string;
	protocol: string;
	host: string;
	hostname: string;
	port: string;
	pathname: string;
	hash: string;
	origin: string;
	params: Array<{ key: string; value: string }>;
}

export function parseUrlString(input: string): ToolResult<ParsedUrl> {
	const trimmed = input.trim();
	if (!trimmed) return { ok: false, error: 'Enter a URL to inspect.' };

	try {
		const url = new URL(trimmed);
		const params: Array<{ key: string; value: string }> = [];
		url.searchParams.forEach((value, key) => {
			params.push({ key, value });
		});
		return {
			ok: true,
			value: {
				href: url.href,
				protocol: url.protocol,
				host: url.host,
				hostname: url.hostname,
				port: url.port,
				pathname: url.pathname,
				hash: url.hash,
				origin: url.origin,
				params
			}
		};
	} catch {
		return {
			ok: false,
			error: 'Invalid URL. Include a valid protocol such as https://example.com/path?a=1'
		};
	}
}
