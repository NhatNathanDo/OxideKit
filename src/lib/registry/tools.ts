export type ToolCategoryId =
	'json-data' | 'encoding' | 'security' | 'text-string' | 'network-api' | 'converters';

export type ToolSlug =
	| 'json-formatter'
	| 'json-diff'
	| 'json-stringify'
	| 'json-yaml'
	| 'json-csv'
	| 'jwt-decoder'
	| 'base64'
	| 'url-encoder'
	| 'html-entities'
	| 'hash-generator'
	| 'uuid-generator'
	| 'password-generator'
	| 'regex-tester'
	| 'text-diff'
	| 'case-converter'
	| 'text-counter'
	| 'line-tools'
	| 'markdown-preview'
	| 'url-parser'
	| 'http-status'
	| 'curl-converter'
	| 'sql-formatter'
	| 'timestamp-converter'
	| 'cron-parser'
	| 'color-converter'
	| 'number-base';

export type ToolRoute = `/tools/${ToolSlug}`;

export interface ToolCategory {
	id: ToolCategoryId;
	name: string;
	shortName: string;
	description: string;
}

export interface ToolDefinition {
	slug: ToolSlug;
	route: ToolRoute;
	name: string;
	shortName: string;
	category: ToolCategoryId;
	description: string;
	keywords: string[];
	popular?: boolean;
	seoTitle: string;
	seoDescription: string;
	usageSteps: string[];
	relatedSlugs: ToolSlug[];
}

export const TOOL_CATEGORIES: ToolCategory[] = [
	{
		id: 'json-data',
		name: 'JSON & Data',
		shortName: 'JSON & Data',
		description: 'Format, validate, diff, escape, and convert structured data.'
	},
	{
		id: 'encoding',
		name: 'Encoding & Tokens',
		shortName: 'Encoding',
		description: 'Inspect JWTs and encode or decode transport formats.'
	},
	{
		id: 'security',
		name: 'Security & Crypto',
		shortName: 'Security',
		description: 'Local Web Crypto digests, UUIDs, and CSPRNG passwords.'
	},
	{
		id: 'text-string',
		name: 'Text, Regex & Docs',
		shortName: 'Text & Regex',
		description: 'Regex testing, diffs, case conversion, line processing, and Markdown.'
	},
	{
		id: 'network-api',
		name: 'Network, API & SQL',
		shortName: 'Network & SQL',
		description: 'Parse URLs & cURL, browse HTTP status codes, and format SQL.'
	},
	{
		id: 'converters',
		name: 'Converters & Time',
		shortName: 'Converters',
		description: 'Timestamps, Cron schedules, colors, and number bases.'
	}
];

export const TOOLS: ToolDefinition[] = (
	[
		// JSON & Data
		{
			slug: 'json-formatter',
			name: 'JSON Formatter',
			shortName: 'JSON Formatter',
			category: 'json-data',
			description: 'Beautify, minify, sort keys, and validate JSON with line/column errors.',
			keywords: ['json', 'format', 'beautify', 'pretty', 'minify', 'validate', 'lint'],
			popular: true,
			seoTitle: 'JSON Formatter, Minifier & Validator | DevSpace',
			seoDescription: 'Format, minify, sort keys, and validate JSON locally in your browser.',
			usageSteps: [
				'Paste raw JSON or upload a .json file.',
				'Choose Format or Minify, indentation, and optional key sorting.',
				'Copy or download the validated output.'
			],
			relatedSlugs: ['json-diff', 'json-yaml', 'json-csv', 'json-stringify']
		},
		{
			slug: 'json-diff',
			name: 'JSON Diff',
			shortName: 'JSON Diff',
			category: 'json-data',
			description: 'Compare two JSON documents semantically ignoring key order.',
			keywords: ['json', 'diff', 'compare', 'delta', 'changes'],
			popular: true,
			seoTitle: 'JSON Diff & Compare | DevSpace',
			seoDescription: 'Compare two JSON payloads side by side locally with semantic key sorting.',
			usageSteps: [
				'Paste original JSON on the left and modified JSON on the right.',
				'Toggle semantic key-order normalization if needed.',
				'Inspect line-by-line additions (+) and deletions (-).'
			],
			relatedSlugs: ['json-formatter', 'text-diff', 'json-yaml']
		},
		{
			slug: 'json-stringify',
			name: 'JSON Stringify & Escape',
			shortName: 'Stringify / Escape',
			category: 'json-data',
			description: 'Escape raw JSON/text into string literals and unescape back.',
			keywords: ['json', 'stringify', 'unstringify', 'escape', 'unescape', 'parse'],
			seoTitle: 'JSON Stringify & Escape | DevSpace',
			seoDescription: 'Stringify, escape, and unescape JSON strings locally in your browser.',
			usageSteps: [
				'Select Stringify/Escape or Parse/Unescape.',
				'Paste text or escaped literal and use Swap to round-trip.'
			],
			relatedSlugs: ['json-formatter', 'base64', 'html-entities']
		},
		{
			slug: 'json-yaml',
			name: 'JSON ↔ YAML',
			shortName: 'JSON ↔ YAML',
			category: 'json-data',
			description: 'Convert bidirectionally between JSON and YAML configs.',
			keywords: ['json', 'yaml', 'yml', 'kubernetes', 'k8s', 'config'],
			popular: true,
			seoTitle: 'JSON to YAML & YAML to JSON Converter | DevSpace',
			seoDescription: 'Convert between JSON and YAML locally with safe parsing.',
			usageSteps: [
				'Pick JSON → YAML or YAML → JSON and indentation.',
				'Paste input, swap direction, or download the result.'
			],
			relatedSlugs: ['json-formatter', 'json-csv', 'json-diff']
		},
		{
			slug: 'json-csv',
			name: 'JSON ↔ CSV',
			shortName: 'JSON ↔ CSV',
			category: 'json-data',
			description: 'Convert JSON arrays to RFC 4180 CSV with nested flattening, or CSV to JSON.',
			keywords: ['json', 'csv', 'tsv', 'excel', 'table', 'flatten'],
			seoTitle: 'JSON to CSV & CSV to JSON Converter | DevSpace',
			seoDescription: 'Convert JSON arrays to CSV and CSV to JSON locally in your browser.',
			usageSteps: [
				'Choose JSON → CSV or CSV → JSON.',
				'Adjust delimiter, header row, and nested object flattening.'
			],
			relatedSlugs: ['json-formatter', 'json-yaml', 'line-tools']
		},

		// Encoding & Tokens
		{
			slug: 'jwt-decoder',
			name: 'JWT Debugger',
			shortName: 'JWT Encoder / Decoder',
			category: 'encoding',
			description: 'Decode, verify, and encode/sign HS256/384/512 JSON Web Tokens locally.',
			keywords: [
				'jwt',
				'token',
				'bearer',
				'oauth',
				'oidc',
				'claims',
				'decode',
				'encode',
				'sign',
				'verify',
				'hs256'
			],
			popular: true,
			seoTitle: 'JWT Encoder, Decoder & Verifier (100% Local) | DevSpace',
			seoDescription:
				'Decode, verify, and encode/sign JSON Web Tokens locally via Web Crypto API without sending tokens to any server.',
			usageSteps: [
				'In Decode mode, paste any JWT to inspect Header, Payload, and exp/iat/nbf claims (optionally verify HMAC signature).',
				'In Encode mode, edit Header/Payload JSON, pick HS256/HS384/HS512, and sign locally with a test secret.',
				'Never paste production signing secrets into any browser.'
			],
			relatedSlugs: ['base64', 'timestamp-converter', 'json-formatter']
		},
		{
			slug: 'base64',
			name: 'Base64',
			shortName: 'Base64',
			category: 'encoding',
			description: 'UTF-8 safe Base64 and URL-safe Base64 encoding and decoding.',
			keywords: ['base64', 'encode', 'decode', 'btoa', 'atob', 'utf8'],
			popular: true,
			seoTitle: 'Base64 Encode & Decode | DevSpace',
			seoDescription: 'UTF-8 and URL-safe Base64 encoding and decoding locally in your browser.',
			usageSteps: [
				'Select Encode or Decode and optional URL-safe mode.',
				'Use Swap to reverse output back into input.'
			],
			relatedSlugs: ['url-encoder', 'jwt-decoder', 'html-entities']
		},
		{
			slug: 'url-encoder',
			name: 'URL Encoder',
			shortName: 'URL Encoder',
			category: 'encoding',
			description: 'Percent-encode or decode query values and full URIs.',
			keywords: ['url', 'uri', 'encode', 'decode', 'percent', 'query'],
			seoTitle: 'URL Encode & Decode | DevSpace',
			seoDescription: 'Encode and decode URLs and query parameters locally in your browser.',
			usageSteps: [
				'Choose Component (encodeURIComponent) or Full URI (encodeURI).',
				'Toggle + as space for form-encoded query strings.'
			],
			relatedSlugs: ['url-parser', 'base64', 'html-entities']
		},
		{
			slug: 'html-entities',
			name: 'HTML Entities',
			shortName: 'HTML Entities',
			category: 'encoding',
			description: 'Encode special HTML characters or decode named/numeric entities safely.',
			keywords: ['html', 'entity', 'entities', 'escape', 'unescape', 'xss'],
			seoTitle: 'HTML Entity Encode & Decode | DevSpace',
			seoDescription: 'Encode and decode HTML entities safely without DOM execution.',
			usageSteps: [
				'Select Encode or Decode mode.',
				'Optionally encode all non-ASCII characters as hex code points.'
			],
			relatedSlugs: ['url-encoder', 'base64', 'markdown-preview']
		},

		// Security & Crypto
		{
			slug: 'hash-generator',
			name: 'Hash Generator',
			shortName: 'Hash Generator',
			category: 'security',
			description: 'Compute MD5, SHA-1, SHA-256, and SHA-512 digests via Web Crypto API.',
			keywords: ['hash', 'md5', 'sha1', 'sha256', 'sha512', 'digest', 'checksum'],
			popular: true,
			seoTitle: 'Hash Generator (MD5, SHA-1, SHA-256, SHA-512) | DevSpace',
			seoDescription: 'Compute MD5 and SHA digests locally in your browser via Web Crypto API.',
			usageSteps: [
				'Enter UTF-8 text to compute all four digests simultaneously.',
				'Review each algorithm status — never use MD5/SHA-1 for passwords.'
			],
			relatedSlugs: ['uuid-generator', 'password-generator', 'base64']
		},
		{
			slug: 'uuid-generator',
			name: 'UUID Generator',
			shortName: 'UUID Generator',
			category: 'security',
			description: 'Generate CSPRNG UUID v4 and time-ordered RFC 9562 UUID v7 in bulk.',
			keywords: ['uuid', 'guid', 'v4', 'v7', 'id', 'random'],
			seoTitle: 'UUID Generator (v4 & v7) | DevSpace',
			seoDescription: 'Generate cryptographically random UUID v4 and time-ordered v7 locally.',
			usageSteps: [
				'Pick UUID v4 or v7, set count (1–100), and toggle case or hyphens.',
				'Click Regenerate or Copy All.'
			],
			relatedSlugs: ['password-generator', 'hash-generator', 'timestamp-converter']
		},
		{
			slug: 'password-generator',
			name: 'Password Generator',
			shortName: 'Password Gen',
			category: 'security',
			description: 'Generate unbiased CSPRNG passwords with live entropy calculation.',
			keywords: ['password', 'secret', 'random', 'csprng', 'entropy', 'token'],
			seoTitle: 'CSPRNG Password Generator | DevSpace',
			seoDescription:
				'Generate cryptographically secure random passwords locally with zero storage.',
			usageSteps: [
				'Configure length (4–128), character sets, and ambiguous-character exclusion.',
				'Copy generated secrets — nothing is ever logged or stored.'
			],
			relatedSlugs: ['uuid-generator', 'hash-generator', 'base64']
		},

		// Text, Regex & Docs
		{
			slug: 'regex-tester',
			name: 'Regex Tester',
			shortName: 'Regex Tester',
			category: 'text-string',
			description: 'Test regular expressions with match highlights, groups, and ReDoS timeout.',
			keywords: ['regex', 'regexp', 'pattern', 'match', 'groups', 'replace'],
			popular: true,
			seoTitle: 'Regex Tester (ReDoS Safe Worker) | DevSpace',
			seoDescription: 'Test JS regular expressions with live highlights and 2s ReDoS protection.',
			usageSteps: [
				'Enter a regex pattern and toggle flags (g, i, m, s, u).',
				'Paste test text and an optional replacement template.',
				'Matches run in a Web Worker with a 2,000ms timeout to prevent freezes.'
			],
			relatedSlugs: ['text-diff', 'line-tools', 'case-converter']
		},
		{
			slug: 'text-diff',
			name: 'Text Diff',
			shortName: 'Text Diff',
			category: 'text-string',
			description: 'Compare two text blocks line by line with whitespace and case toggles.',
			keywords: ['text', 'diff', 'compare', 'patch', 'lines'],
			seoTitle: 'Text Diff & Compare | DevSpace',
			seoDescription: 'Compare two text files or logs line by line locally in your browser.',
			usageSteps: [
				'Paste original and modified text side by side.',
				'Toggle Ignore whitespace or Ignore case to focus on semantic edits.'
			],
			relatedSlugs: ['json-diff', 'line-tools', 'regex-tester']
		},
		{
			slug: 'case-converter',
			name: 'Case Converter',
			shortName: 'Case Converter',
			category: 'text-string',
			description: 'Convert identifiers between camelCase, PascalCase, snake_case, and kebab-case.',
			keywords: ['case', 'camel', 'snake', 'kebab', 'pascal', 'constant', 'naming'],
			seoTitle: 'Case Converter (camelCase, snake_case, kebab-case) | DevSpace',
			seoDescription: 'Convert code identifiers and text across all naming conventions locally.',
			usageSteps: [
				'Type or paste one or more lines of identifiers.',
				'Copy any converted format with one click.'
			],
			relatedSlugs: ['text-counter', 'line-tools', 'regex-tester']
		},
		{
			slug: 'text-counter',
			name: 'Text Counter',
			shortName: 'Text Counter',
			category: 'text-string',
			description: 'Inspect characters, exact UTF-8 byte length, words, lines, and reading time.',
			keywords: ['count', 'characters', 'bytes', 'utf8', 'words', 'lines', 'length'],
			seoTitle: 'Text & UTF-8 Byte Counter | DevSpace',
			seoDescription: 'Count characters, exact UTF-8 bytes, words, and lines locally.',
			usageSteps: [
				'Paste or type text to see live character and UTF-8 byte counts.',
				'Useful for database column limits and API payload checks.'
			],
			relatedSlugs: ['case-converter', 'line-tools', 'markdown-preview']
		},
		{
			slug: 'line-tools',
			name: 'Line Deduplicate & Sort',
			shortName: 'Line Tools',
			category: 'text-string',
			description: 'Remove duplicate lines, trim whitespace, drop blanks, and sort naturally.',
			keywords: ['lines', 'dedupe', 'duplicate', 'unique', 'sort', 'clean', 'list'],
			seoTitle: 'Remove Duplicate Lines & Sort Lines | DevSpace',
			seoDescription: 'Deduplicate, trim, filter, and sort multi-line text lists locally.',
			usageSteps: [
				'Paste a multi-line list or log output.',
				'Toggle deduplicate, trim, remove empty lines, and sort order.'
			],
			relatedSlugs: ['text-diff', 'text-counter', 'json-csv']
		},
		{
			slug: 'markdown-preview',
			name: 'Markdown Preview',
			shortName: 'Markdown',
			category: 'text-string',
			description: 'Live split-pane Markdown editor with XSS-safe HTML preview.',
			keywords: ['markdown', 'md', 'preview', 'readme', 'html'],
			seoTitle: 'Live Markdown Preview | DevSpace',
			seoDescription: 'Write and preview Markdown side by side with XSS-safe rendering.',
			usageSteps: [
				'Write Markdown on the left to inspect live preview on the right.',
				'Copy sanitized HTML output at any time.'
			],
			relatedSlugs: ['html-entities', 'text-counter', 'text-diff']
		},

		// Network, API & SQL
		{
			slug: 'url-parser',
			name: 'URL Parser',
			shortName: 'URL Parser',
			category: 'network-api',
			description: 'Break down protocol, host, port, path, hash, and decoded query parameters.',
			keywords: ['url', 'parse', 'query', 'params', 'host', 'pathname'],
			seoTitle: 'URL & Query String Parser | DevSpace',
			seoDescription: 'Inspect URL components and decoded query parameters locally.',
			usageSteps: [
				'Paste any valid URL with protocol (https://...).',
				'Inspect each component and copy individual query parameter values.'
			],
			relatedSlugs: ['url-encoder', 'curl-converter', 'http-status']
		},
		{
			slug: 'http-status',
			name: 'HTTP Status Codes',
			shortName: 'HTTP Status',
			category: 'network-api',
			description: 'Fast searchable reference for 1xx–5xx HTTP status codes.',
			keywords: ['http', 'status', 'code', '404', '422', '429', '500', 'rest', 'api'],
			seoTitle: 'HTTP Status Code Reference | DevSpace',
			seoDescription: 'Quick filterable developer reference for 1xx–5xx HTTP status codes.',
			usageSteps: [
				'Search by code (e.g. 422, 429) or keyword (e.g. redirect, gateway).',
				'Filter by status class (1xx–5xx).'
			],
			relatedSlugs: ['curl-converter', 'url-parser', 'jwt-decoder']
		},
		{
			slug: 'curl-converter',
			name: 'cURL Converter',
			shortName: 'cURL Converter',
			category: 'network-api',
			description: 'Parse cURL commands and generate JS fetch, Go net/http, or PHP snippets.',
			keywords: ['curl', 'fetch', 'javascript', 'go', 'php', 'http', 'api', 'request'],
			seoTitle: 'cURL to Fetch, Go & PHP Converter | DevSpace',
			seoDescription: 'Parse cURL commands and convert to JavaScript fetch, Go, or PHP locally.',
			usageSteps: [
				'Paste a cURL command copied from DevTools or API docs.',
				'Switch between Parsed view, JavaScript fetch, Go, and PHP tabs.'
			],
			relatedSlugs: ['url-parser', 'http-status', 'json-formatter']
		},
		{
			slug: 'sql-formatter',
			name: 'SQL Formatter',
			shortName: 'SQL Formatter',
			category: 'network-api',
			description: 'Format minified SQL queries with clause line breaks and keyword casing.',
			keywords: ['sql', 'format', 'query', 'postgres', 'mysql', 'beautify'],
			seoTitle: 'SQL Query Formatter | DevSpace',
			seoDescription: 'Format and beautify SQL queries locally in your browser.',
			usageSteps: [
				'Paste a raw or minified SQL query.',
				'Toggle uppercase SQL keywords and copy the formatted query.'
			],
			relatedSlugs: ['json-formatter', 'json-csv', 'text-diff']
		},

		// Converters & Time
		{
			slug: 'timestamp-converter',
			name: 'Timestamp Converter',
			shortName: 'Timestamp',
			category: 'converters',
			description: 'Convert Unix epoch (s/ms/µs) to UTC, local, and relative time.',
			keywords: ['timestamp', 'unix', 'epoch', 'date', 'time', 'utc', 'iso8601'],
			popular: true,
			seoTitle: 'Unix Timestamp Converter | DevSpace',
			seoDescription: 'Convert Unix timestamps and ISO-8601 dates locally in your browser.',
			usageSteps: [
				'Copy current epoch from the live clock or paste any timestamp.',
				'Convert ISO-8601 date strings back to Unix seconds and milliseconds.'
			],
			relatedSlugs: ['cron-parser', 'jwt-decoder', 'uuid-generator']
		},
		{
			slug: 'cron-parser',
			name: 'Cron Parser',
			shortName: 'Cron Parser',
			category: 'converters',
			description: 'Explain 5-field cron expressions and preview the next 5 UTC run times.',
			keywords: ['cron', 'schedule', 'crontab', 'kubernetes', 'ci', 'timer'],
			seoTitle: 'Cron Expression Parser & Next Runs | DevSpace',
			seoDescription: 'Validate 5-field cron expressions and preview upcoming schedules locally.',
			usageSteps: [
				'Enter a 5-field cron expression or pick a common preset.',
				'Verify the human-readable schedule and next 5 UTC execution timestamps.'
			],
			relatedSlugs: ['timestamp-converter', 'json-yaml', 'regex-tester']
		},
		{
			slug: 'color-converter',
			name: 'Color Converter',
			shortName: 'Color Converter',
			category: 'converters',
			description: 'Convert HEX, RGB, and HSL with live swatch and WCAG contrast ratios.',
			keywords: ['color', 'hex', 'rgb', 'hsl', 'contrast', 'wcag', 'css'],
			seoTitle: 'HEX, RGB & HSL Color Converter | DevSpace',
			seoDescription: 'Convert HEX, RGB, and HSL colors with WCAG contrast check locally.',
			usageSteps: [
				'Enter HEX, RGB, or HSL (or use the native color picker).',
				'Copy synchronized formats and check WCAG AA/AAA contrast ratios.'
			],
			relatedSlugs: ['number-base', 'case-converter', 'markdown-preview']
		},
		{
			slug: 'number-base',
			name: 'Number Base Converter',
			shortName: 'Number Base',
			category: 'converters',
			description:
				'Convert arbitrary-precision BigInt integers across Binary, Octal, Decimal, and Hex.',
			keywords: ['binary', 'octal', 'decimal', 'hex', 'base', 'radix', 'bigint'],
			seoTitle: 'Binary, Octal, Decimal & Hex Converter | DevSpace',
			seoDescription: 'Convert integers across Base 2, 8, 10, and 16 with BigInt precision.',
			usageSteps: [
				'Choose the source base (Binary, Octal, Decimal, or Hex).',
				'Enter an integer to view synchronized conversions across all four bases.'
			],
			relatedSlugs: ['color-converter', 'timestamp-converter', 'hash-generator']
		}
	] as Omit<ToolDefinition, 'route'>[]
).map((t) => ({ ...t, route: `/tools/${t.slug}` }));

export const SITE_URL = 'https://devspace.vercel.app';

export function getToolBySlug(slug: ToolSlug): ToolDefinition | undefined {
	return TOOLS.find((t) => t.slug === slug);
}

export function getToolsByCategory(categoryId: ToolCategoryId): ToolDefinition[] {
	return TOOLS.filter((t) => t.category === categoryId);
}

export function getRelatedTools(tool: ToolDefinition): ToolDefinition[] {
	return tool.relatedSlugs
		.map((slug) => getToolBySlug(slug))
		.filter((t): t is ToolDefinition => Boolean(t));
}

export function searchTools(query: string): ToolDefinition[] {
	const q = query.trim().toLowerCase();
	if (!q) return TOOLS;

	const tokens = q.split(/\s+/).filter(Boolean);
	const scored: Array<{ tool: ToolDefinition; score: number }> = [];

	for (const tool of TOOLS) {
		const categoryName =
			TOOL_CATEGORIES.find((c) => c.id === tool.category)?.name.toLowerCase() ?? '';
		const nameLower = tool.name.toLowerCase();
		const descLower = tool.description.toLowerCase();
		const keywordsLower = tool.keywords.join(' ').toLowerCase();

		let score = 0;
		let allMatch = true;
		for (const token of tokens) {
			let tokenScore = 0;
			if (nameLower.startsWith(token)) tokenScore += 10;
			else if (nameLower.includes(token)) tokenScore += 7;
			if (tool.keywords.some((k) => k === token)) tokenScore += 9;
			else if (keywordsLower.includes(token)) tokenScore += 5;
			if (categoryName.includes(token)) tokenScore += 3;
			if (descLower.includes(token)) tokenScore += 2;

			if (tokenScore === 0) {
				allMatch = false;
				break;
			}
			score += tokenScore;
		}

		if (allMatch) scored.push({ tool, score });
	}

	return scored.sort((a, b) => b.score - a.score).map((item) => item.tool);
}
