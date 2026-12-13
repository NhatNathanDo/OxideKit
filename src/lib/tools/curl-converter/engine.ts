import type { ToolResult } from '../types';

export interface ParsedCurl {
	method: string;
	url: string;
	headers: Record<string, string>;
	body?: string;
}

function tokenizeShell(command: string): string[] {
	const cleaned = command.replace(/\\\r?\n/g, ' ').trim();
	const tokens: string[] = [];
	let current = '';
	let quote: "'" | '"' | null = null;

	for (let i = 0; i < cleaned.length; i++) {
		const ch = cleaned[i];
		if (quote) {
			if (ch === '\\' && quote === '"' && i + 1 < cleaned.length) {
				current += cleaned[++i];
			} else if (ch === quote) {
				quote = null;
			} else {
				current += ch;
			}
		} else if (ch === "'" || ch === '"') {
			quote = ch;
		} else if (/\s/.test(ch)) {
			if (current) {
				tokens.push(current);
				current = '';
			}
		} else {
			current += ch;
		}
	}
	if (current) tokens.push(current);
	return tokens;
}

export function parseCurlCommand(input: string): ToolResult<ParsedCurl> {
	if (!input.trim()) return { ok: false, error: 'Paste a cURL command.' };
	const tokens = tokenizeShell(input);
	if (tokens.length === 0 || tokens[0].toLowerCase() !== 'curl') {
		return { ok: false, error: 'Command must start with "curl".' };
	}

	let method = '';
	let url = '';
	const headers: Record<string, string> = {};
	let body: string | undefined;

	for (let i = 1; i < tokens.length; i++) {
		const tok = tokens[i];
		if (tok === '-X' || tok === '--request') {
			method = (tokens[++i] ?? 'GET').toUpperCase();
		} else if (tok === '-H' || tok === '--header') {
			const hdr = tokens[++i] ?? '';
			const colon = hdr.indexOf(':');
			if (colon > 0) {
				headers[hdr.slice(0, colon).trim()] = hdr.slice(colon + 1).trim();
			}
		} else if (
			tok === '-d' ||
			tok === '--data' ||
			tok === '--data-raw' ||
			tok === '--data-binary'
		) {
			body = tokens[++i] ?? '';
		} else if (tok === '-u' || tok === '--user') {
			const creds = tokens[++i] ?? '';
			headers['Authorization'] = `Basic ${btoa(creds)}`;
		} else if (!tok.startsWith('-') && !url) {
			url = tok;
		}
	}

	if (!url) {
		return { ok: false, error: 'Could not find a target URL in the cURL command.' };
	}

	return {
		ok: true,
		value: {
			method: method || (body ? 'POST' : 'GET'),
			url,
			headers,
			body
		}
	};
}

export function curlToFetch(parsed: ParsedCurl): string {
	const init: string[] = [];
	if (parsed.method !== 'GET') init.push(`  method: ${JSON.stringify(parsed.method)},`);
	if (Object.keys(parsed.headers).length > 0) {
		init.push(`  headers: ${JSON.stringify(parsed.headers, null, 2).replace(/\n/g, '\n  ')},`);
	}
	if (parsed.body !== undefined) {
		init.push(`  body: ${JSON.stringify(parsed.body)},`);
	}

	if (init.length === 0) {
		return `const res = await fetch(${JSON.stringify(parsed.url)});\nconst data = await res.json();`;
	}
	return `const res = await fetch(${JSON.stringify(parsed.url)}, {\n${init.join('\n')}\n});\nconst data = await res.json();`;
}

export function curlToGo(parsed: ParsedCurl): string {
	const bodyInit = parsed.body ? `strings.NewReader(${JSON.stringify(parsed.body)})` : 'nil';
	const headerLines = Object.entries(parsed.headers)
		.map(([k, v]) => `\treq.Header.Set(${JSON.stringify(k)}, ${JSON.stringify(v)})`)
		.join('\n');

	return `package main

import (
\t"fmt"
\t"io"
\t"net/http"${parsed.body ? '\n\t"strings"' : ''}
)

func main() {
\treq, err := http.NewRequest(${JSON.stringify(parsed.method)}, ${JSON.stringify(parsed.url)}, ${bodyInit})
\tif err != nil {
\t\tpanic(err)
\t}
${headerLines ? `${headerLines}\n` : ''}\tresp, err := http.DefaultClient.Do(req)
\tif err != nil {
\t\tpanic(err)
\t}
\tdefer resp.Body.Close()
\tbody, _ := io.ReadAll(resp.Body)
\tfmt.Println(string(body))
}`;
}

export function curlToPhp(parsed: ParsedCurl): string {
	const hdrs = Object.entries(parsed.headers)
		.map(([k, v]) => `    ${JSON.stringify(`${k}: ${v}`)}`)
		.join(',\n');

	return `<?php
$ch = curl_init(${JSON.stringify(parsed.url)});
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_CUSTOMREQUEST => ${JSON.stringify(parsed.method)},${
		hdrs ? `\n  CURLOPT_HTTPHEADER => [\n${hdrs}\n  ],` : ''
	}${parsed.body !== undefined ? `\n  CURLOPT_POSTFIELDS => ${JSON.stringify(parsed.body)},` : ''}
]);
$response = curl_exec($ch);
curl_close($ch);
echo $response;`;
}
