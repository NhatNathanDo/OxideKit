export type ToolCategoryId =
	| 'json-data'
	| 'codegen'
	| 'security'
	| 'encoding'
	| 'text-string'
	| 'network-time'
	| 'frontend-media';

export type ToolSlug =
	| 'json-formatter'
	| 'json-diff'
	| 'json-stringify'
	| 'json-yaml'
	| 'json-csv'
	| 'json-to-ts'
	| 'json-tree'
	| 'env-json'
	| 'xml-formatter'
	| 'jwt-decoder'
	| 'base64'
	| 'url-encoder'
	| 'html-entities'
	| 'unicode-inspector'
	| 'hash-generator'
	| 'uuid-generator'
	| 'password-generator'
	| 'chmod'
	| 'regex-tester'
	| 'text-diff'
	| 'case-converter'
	| 'text-counter'
	| 'line-tools'
	| 'markdown-preview'
	| 'lorem-generator'
	| 'url-parser'
	| 'http-status'
	| 'http-headers'
	| 'curl-converter'
	| 'sql-formatter'
	| 'cidr-calculator'
	| 'user-agent'
	| 'timestamp-converter'
	| 'cron-parser'
	| 'color-converter'
	| 'number-base'
	| 'qr-code'
	| 'svg-preview'
	| 'toml-converter'
	| 'docker-compose'
	| 'json-schema'
	| 'x509-decoder'
	| 'id-generator'
	| 'crypto-cipher'
	| 'contrast-checker'
	| 'css-clamp'
	| 'image-base64'
	| 'og-meta'
	| 'pkce-generator'
	| 'data-to-sql'
	| 'hex-binary'
	| 'basic-auth'
	| 'world-clock'
	| 'token-counter'
	| 'json-to-zod'
	| 'oklch-converter'
	| 'mermaid-preview'
	| 'jsonpath'
	| 'csp-generator'
	| 'image-converter'
	| 'totp-generator'
	| 'keypair-generator'
	| 'webhook-verifier'
	| 'json-to-model'
	| 'mock-data-generator'
	| 'semver-tester'
	| 'gitignore-generator'
	| 'svg-optimizer'
	| 'css-shadow-generator'
	| 'favicon-generator'
	| 'slug-generator'
	| 'markdown-table';

export type ToolRoute = `/${ToolSlug}`;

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
		description: 'Format, query, diff, escape, and convert structured data formats.'
	},
	{
		id: 'codegen',
		name: 'Code, Schema & SQL',
		shortName: 'Code & SQL',
		description: 'Generate TypeScript, Zod, JSON Schema, SQL, cURL, and Docker Compose.'
	},
	{
		id: 'security',
		name: 'Security & Auth',
		shortName: 'Security & Auth',
		description: 'JWT, Web Crypto ciphers, hashes, PKCE, CSP, X.509, and CSPRNG IDs.'
	},
	{
		id: 'encoding',
		name: 'Encoding & Bytes',
		shortName: 'Encoding',
		description: 'Encode or decode Base64, URLs, HTML entities, Unicode, Hex, and bases.'
	},
	{
		id: 'text-string',
		name: 'Text, Regex & AI',
		shortName: 'Text & AI',
		description: 'Regex testing, diffs, LLM token counting, Markdown, and line tools.'
	},
	{
		id: 'network-time',
		name: 'Network, DevOps & Time',
		shortName: 'Network & Time',
		description: 'URLs, HTTP headers/status, CIDR subnets, chmod, timestamps, and Cron.'
	},
	{
		id: 'frontend-media',
		name: 'Design, CSS & Media',
		shortName: 'Design & Media',
		description: 'OKLCH palettes, WCAG contrast, CSS clamp(), Mermaid, SVG, QR, and images.'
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
			seoTitle: 'JSON Formatter, Minifier & Validator | OxideKit',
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
			seoTitle: 'JSON Diff & Compare | OxideKit',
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
			seoTitle: 'JSON Stringify & Escape | OxideKit',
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
			seoTitle: 'JSON to YAML & YAML to JSON Converter | OxideKit',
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
			seoTitle: 'JSON to CSV & CSV to JSON Converter | OxideKit',
			seoDescription: 'Convert JSON arrays to CSV and CSV to JSON locally in your browser.',
			usageSteps: [
				'Choose JSON → CSV or CSV → JSON.',
				'Adjust delimiter, header row, and nested object flattening.'
			],
			relatedSlugs: ['json-formatter', 'json-yaml', 'line-tools']
		},
		{
			slug: 'json-to-ts',
			name: 'JSON → TypeScript',
			shortName: 'JSON → TS',
			category: 'codegen',
			description: 'Generate TypeScript interfaces and types directly from JSON payloads.',
			keywords: ['json', 'typescript', 'ts', 'interface', 'type', 'schema', 'codegen'],
			seoTitle: 'JSON to TypeScript Interface Generator | OxideKit',
			seoDescription:
				'Convert JSON payloads into clean TypeScript interfaces locally in your browser.',
			usageSteps: [
				'Paste a JSON object or array.',
				'Customize the root interface name and export toggle.',
				'Copy the generated TypeScript definitions.'
			],
			relatedSlugs: ['json-formatter', 'json-tree', 'json-yaml']
		},
		{
			slug: 'json-tree',
			name: 'JSON Tree & Path',
			shortName: 'JSON Tree',
			category: 'json-data',
			description: 'Explore nested JSON interactively and copy JSONPath expressions.',
			keywords: ['json', 'tree', 'viewer', 'jsonpath', 'explorer', 'nested'],
			seoTitle: 'JSON Tree Viewer & JSONPath Explorer | OxideKit',
			seoDescription:
				'Inspect deeply nested JSON as an interactive collapsible tree and copy JSONPath.',
			usageSteps: [
				'Paste any JSON document to render its interactive tree.',
				'Expand or collapse nested objects and arrays.',
				'Click any node path to copy its JSONPath expression.'
			],
			relatedSlugs: ['json-formatter', 'json-to-ts', 'json-diff']
		},
		{
			slug: 'env-json',
			name: '.env ↔ JSON',
			shortName: '.env ↔ JSON',
			category: 'json-data',
			description: 'Convert .env environment files to JSON objects and back cleanly.',
			keywords: ['env', 'dotenv', 'json', 'environment', 'variables', 'config', 'vercel'],
			seoTitle: '.env to JSON & JSON to .env Converter | OxideKit',
			seoDescription: 'Convert .env files to JSON and JSON to .env locally in your browser.',
			usageSteps: [
				'Choose .env → JSON or JSON → .env.',
				'Paste environment variables (comments and export prefixes are handled).'
			],
			relatedSlugs: ['json-yaml', 'json-formatter', 'base64']
		},
		{
			slug: 'xml-formatter',
			name: 'XML Formatter',
			shortName: 'XML Formatter',
			category: 'json-data',
			description: 'Beautify, minify, and validate XML tag structure locally.',
			keywords: ['xml', 'format', 'beautify', 'minify', 'validate', 'soap', 'pom'],
			seoTitle: 'XML Formatter, Minifier & Validator | OxideKit',
			seoDescription: 'Format, minify, and validate XML documents locally in your browser.',
			usageSteps: [
				'Paste raw XML and select Format or Minify.',
				'Mismatched or unclosed tags are flagged immediately.'
			],
			relatedSlugs: ['json-formatter', 'svg-preview', 'html-entities']
		},

		// Encoding & Tokens
		{
			slug: 'jwt-decoder',
			name: 'JWT Debugger',
			shortName: 'JWT Encoder / Decoder',
			category: 'security',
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
			seoTitle: 'JWT Encoder, Decoder & Verifier (100% Local) | OxideKit',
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
			seoTitle: 'Base64 Encode & Decode | OxideKit',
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
			seoTitle: 'URL Encode & Decode | OxideKit',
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
			seoTitle: 'HTML Entity Encode & Decode | OxideKit',
			seoDescription: 'Encode and decode HTML entities safely without DOM execution.',
			usageSteps: [
				'Select Encode or Decode mode.',
				'Optionally encode all non-ASCII characters as hex code points.'
			],
			relatedSlugs: ['url-encoder', 'base64', 'markdown-preview']
		},
		{
			slug: 'unicode-inspector',
			name: 'Unicode Inspector',
			shortName: 'Unicode',
			category: 'encoding',
			description: 'Inspect U+XXXX code points, UTF-8 hex bytes, JS escapes, and HTML entities.',
			keywords: ['unicode', 'utf8', 'codepoint', 'emoji', 'hex', 'escape', 'char'],
			seoTitle: 'Unicode & UTF-8 Character Inspector | OxideKit',
			seoDescription: 'Inspect Unicode code points, UTF-8 bytes, and escape sequences locally.',
			usageSteps: [
				'Type or paste characters, accents, or emojis.',
				'Inspect exact U+XXXX code points and UTF-8 byte sequences.'
			],
			relatedSlugs: ['html-entities', 'base64', 'text-counter']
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
			seoTitle: 'Hash Generator (MD5, SHA-1, SHA-256, SHA-512) | OxideKit',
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
			seoTitle: 'UUID Generator (v4 & v7) | OxideKit',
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
			seoTitle: 'CSPRNG Password Generator | OxideKit',
			seoDescription:
				'Generate cryptographically secure random passwords locally with zero storage.',
			usageSteps: [
				'Configure length (4–128), character sets, and ambiguous-character exclusion.',
				'Copy generated secrets — nothing is ever logged or stored.'
			],
			relatedSlugs: ['uuid-generator', 'hash-generator', 'base64']
		},
		{
			slug: 'chmod',
			name: 'Chmod Calculator',
			shortName: 'Chmod',
			category: 'network-time',
			description: 'Calculate Unix octal permissions (755, 644) and symbolic rwxr-xr-x flags.',
			keywords: ['chmod', 'unix', 'linux', 'permissions', 'octal', '755', '644', 'rwx'],
			seoTitle: 'Unix Chmod Permission Calculator | OxideKit',
			seoDescription:
				'Convert Unix file permissions between octal (755), symbolic (rwxr-xr-x), and checkboxes.',
			usageSteps: [
				'Toggle Read/Write/Execute switches or enter an octal code like 755.',
				'Copy the octal mode, symbolic string, or chmod command.'
			],
			relatedSlugs: ['cidr-calculator', 'cron-parser', 'number-base']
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
			seoTitle: 'Regex Tester (ReDoS Safe Worker) | OxideKit',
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
			seoTitle: 'Text Diff & Compare | OxideKit',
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
			seoTitle: 'Case Converter (camelCase, snake_case, kebab-case) | OxideKit',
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
			seoTitle: 'Text & UTF-8 Byte Counter | OxideKit',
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
			seoTitle: 'Remove Duplicate Lines & Sort Lines | OxideKit',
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
			seoTitle: 'Live Markdown Preview | OxideKit',
			seoDescription: 'Write and preview Markdown side by side with XSS-safe rendering.',
			usageSteps: [
				'Write Markdown on the left to inspect live preview on the right.',
				'Copy sanitized HTML output at any time.'
			],
			relatedSlugs: ['html-entities', 'text-counter', 'text-diff']
		},
		{
			slug: 'lorem-generator',
			name: 'Lorem & Mock JSON',
			shortName: 'Lorem / Mock',
			category: 'text-string',
			description: 'Generate placeholder paragraphs, sentences, words, or realistic mock JSON.',
			keywords: ['lorem', 'ipsum', 'mock', 'fake', 'placeholder', 'dummy', 'json'],
			seoTitle: 'Lorem Ipsum & Mock JSON Generator | OxideKit',
			seoDescription: 'Generate Lorem Ipsum placeholder text or mock JSON user records locally.',
			usageSteps: [
				'Choose Paragraphs, Sentences, Words, or Mock JSON.',
				'Adjust count and click Regenerate or Copy.'
			],
			relatedSlugs: ['uuid-generator', 'json-formatter', 'text-counter']
		},

		// Network, API & SQL
		{
			slug: 'url-parser',
			name: 'URL Parser',
			shortName: 'URL Parser',
			category: 'network-time',
			description: 'Break down protocol, host, port, path, hash, and decoded query parameters.',
			keywords: ['url', 'parse', 'query', 'params', 'host', 'pathname'],
			seoTitle: 'URL & Query String Parser | OxideKit',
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
			category: 'network-time',
			description: 'Fast searchable reference for 1xx–5xx HTTP status codes.',
			keywords: ['http', 'status', 'code', '404', '422', '429', '500', 'rest', 'api'],
			seoTitle: 'HTTP Status Code Reference | OxideKit',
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
			category: 'codegen',
			description: 'Parse cURL commands and generate JS fetch, Go net/http, or PHP snippets.',
			keywords: ['curl', 'fetch', 'javascript', 'go', 'php', 'http', 'api', 'request'],
			seoTitle: 'cURL to Fetch, Go & PHP Converter | OxideKit',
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
			category: 'codegen',
			description: 'Format minified SQL queries with clause line breaks and keyword casing.',
			keywords: ['sql', 'format', 'query', 'postgres', 'mysql', 'beautify'],
			seoTitle: 'SQL Query Formatter | OxideKit',
			seoDescription: 'Format and beautify SQL queries locally in your browser.',
			usageSteps: [
				'Paste a raw or minified SQL query.',
				'Toggle uppercase SQL keywords and copy the formatted query.'
			],
			relatedSlugs: ['json-formatter', 'json-csv', 'text-diff']
		},
		{
			slug: 'http-headers',
			name: 'HTTP Header Parser',
			shortName: 'HTTP Headers',
			category: 'network-time',
			description: 'Parse raw HTTP headers into a table with security & caching explanations.',
			keywords: ['http', 'headers', 'cors', 'csp', 'cache-control', 'cookie', 'parse'],
			seoTitle: 'HTTP Header Parser & Inspector | OxideKit',
			seoDescription:
				'Parse raw HTTP headers and inspect caching, CORS, and security directives locally.',
			usageSteps: [
				'Paste raw HTTP request or response headers from DevTools.',
				'Inspect parsed key-value pairs and built-in directive hints.'
			],
			relatedSlugs: ['http-status', 'curl-converter', 'url-parser']
		},
		{
			slug: 'cidr-calculator',
			name: 'CIDR / IP Subnet',
			shortName: 'CIDR Subnet',
			category: 'network-time',
			description: 'Calculate IPv4 network, broadcast, netmask, and usable host range from CIDR.',
			keywords: ['cidr', 'ip', 'subnet', 'netmask', 'ipv4', 'network', 'devops', 'vpc'],
			seoTitle: 'IPv4 CIDR & Subnet Calculator | OxideKit',
			seoDescription:
				'Compute IPv4 network address, broadcast, netmask, and host ranges from CIDR locally.',
			usageSteps: [
				'Enter an IPv4 CIDR block such as 192.168.1.0/24 or 10.0.0.0/16.',
				'Copy network, broadcast, netmask, or usable IP bounds.'
			],
			relatedSlugs: ['chmod', 'number-base', 'url-parser']
		},
		{
			slug: 'user-agent',
			name: 'User-Agent Parser',
			shortName: 'User-Agent',
			category: 'network-time',
			description:
				'Identify browser, rendering engine, OS, and device type from User-Agent strings.',
			keywords: ['user-agent', 'ua', 'browser', 'os', 'device', 'mobile', 'parse'],
			seoTitle: 'User-Agent String Parser | OxideKit',
			seoDescription:
				'Parse browser, engine, OS, and device details from User-Agent strings locally.',
			usageSteps: [
				'Paste any User-Agent string or click "Use my browser UA".',
				'Inspect parsed browser, engine, OS, and device class.'
			],
			relatedSlugs: ['http-headers', 'url-parser', 'http-status']
		},

		// Converters & Time
		{
			slug: 'timestamp-converter',
			name: 'Timestamp Converter',
			shortName: 'Timestamp',
			category: 'network-time',
			description: 'Convert Unix epoch (s/ms/µs) to UTC, local, and relative time.',
			keywords: ['timestamp', 'unix', 'epoch', 'date', 'time', 'utc', 'iso8601'],
			popular: true,
			seoTitle: 'Unix Timestamp Converter | OxideKit',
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
			category: 'network-time',
			description: 'Explain 5-field cron expressions and preview the next 5 UTC run times.',
			keywords: ['cron', 'schedule', 'crontab', 'kubernetes', 'ci', 'timer'],
			seoTitle: 'Cron Expression Parser & Next Runs | OxideKit',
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
			category: 'frontend-media',
			description: 'Convert HEX, RGB, and HSL with live swatch and WCAG contrast ratios.',
			keywords: ['color', 'hex', 'rgb', 'hsl', 'contrast', 'wcag', 'css'],
			seoTitle: 'HEX, RGB & HSL Color Converter | OxideKit',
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
			category: 'encoding',
			description:
				'Convert arbitrary-precision BigInt integers across Binary, Octal, Decimal, and Hex.',
			keywords: ['binary', 'octal', 'decimal', 'hex', 'base', 'radix', 'bigint'],
			seoTitle: 'Binary, Octal, Decimal & Hex Converter | OxideKit',
			seoDescription: 'Convert integers across Base 2, 8, 10, and 16 with BigInt precision.',
			usageSteps: [
				'Choose the source base (Binary, Octal, Decimal, or Hex).',
				'Enter an integer to view synchronized conversions across all four bases.'
			],
			relatedSlugs: ['color-converter', 'timestamp-converter', 'hash-generator']
		},
		{
			slug: 'qr-code',
			name: 'QR Code Generator',
			shortName: 'QR Code',
			category: 'frontend-media',
			description: 'Generate scannable SVG and PNG QR codes locally for URLs and text.',
			keywords: ['qr', 'qrcode', 'barcode', 'mobile', 'link', 'svg', 'png'],
			seoTitle: 'Local QR Code Generator (SVG & PNG) | OxideKit',
			seoDescription: 'Generate QR codes locally in your browser and download as SVG or PNG.',
			usageSteps: [
				'Enter a URL or text and select error correction level (L/M/Q/H).',
				'Download the generated QR code as crisp SVG or PNG.'
			],
			relatedSlugs: ['url-encoder', 'url-parser', 'svg-preview']
		},
		{
			slug: 'svg-preview',
			name: 'SVG Preview & Data URI',
			shortName: 'SVG Preview',
			category: 'frontend-media',
			description:
				'Preview SVG safely on light/dark checkerboards, minify, and export CSS Data URI.',
			keywords: ['svg', 'preview', 'minify', 'optimize', 'data-uri', 'css', 'icon'],
			seoTitle: 'SVG Preview, Minifier & CSS Data URI | OxideKit',
			seoDescription:
				'Preview sanitized SVG snippets, minify markup, and generate CSS Data URIs locally.',
			usageSteps: [
				'Paste an <svg>...</svg> snippet to preview safely.',
				'Copy minified SVG or ready-to-use CSS background-image Data URI.'
			],
			relatedSlugs: ['xml-formatter', 'color-converter', 'qr-code']
		},
		{
			slug: 'toml-converter',
			name: 'TOML ↔ JSON / YAML',
			shortName: 'TOML Converter',
			category: 'json-data',
			description: 'Convert between TOML, JSON, and YAML configuration files locally.',
			keywords: ['toml', 'json', 'yaml', 'cargo', 'pyproject', 'config', 'convert'],
			seoTitle: 'TOML to JSON & YAML Converter | OxideKit',
			seoDescription:
				'Convert TOML, JSON, and YAML files bidirectionally in your browser with zero uploads.',
			usageSteps: [
				'Choose source and target formats (TOML, JSON, or YAML).',
				'Paste Cargo.toml, pyproject.toml, or JSON/YAML config to convert instantly.'
			],
			relatedSlugs: ['json-yaml', 'env-json', 'json-formatter']
		},
		{
			slug: 'json-schema',
			name: 'JSON Schema Generator',
			shortName: 'JSON Schema',
			category: 'codegen',
			description: 'Infer Draft 2020-12 JSON Schema with format detection from sample JSON.',
			keywords: ['json', 'schema', 'draft-2020-12', 'validate', 'openapi', 'types'],
			seoTitle: 'JSON Schema Generator (Draft 2020-12) | OxideKit',
			seoDescription:
				'Generate JSON Schema Draft 2020-12 definitions with email, UUID, URI, and date-time format detection locally.',
			usageSteps: [
				'Paste a sample JSON payload into the editor.',
				'Toggle required fields, additionalProperties, and string format inference.'
			],
			relatedSlugs: ['json-to-ts', 'json-formatter', 'json-tree']
		},
		{
			slug: 'docker-compose',
			name: 'Docker Run → Compose',
			shortName: 'Docker Compose',
			category: 'codegen',
			description: 'Convert docker run CLI commands into clean docker-compose.yml files.',
			keywords: ['docker', 'compose', 'yaml', 'container', 'devops', 'run'],
			seoTitle: 'Docker Run to Docker Compose Converter | OxideKit',
			seoDescription:
				'Convert docker run commands with ports, volumes, env vars, and networks into docker-compose.yml locally.',
			usageSteps: [
				'Paste a single-line or multi-line docker run command.',
				'Copy the generated docker-compose.yml service definition.'
			],
			relatedSlugs: ['json-yaml', 'env-json', 'curl-converter']
		},
		{
			slug: 'x509-decoder',
			name: 'X.509 PEM Decoder',
			shortName: 'X.509 Cert',
			category: 'security',
			description:
				'Inspect SSL/TLS PEM certificates, SANs, validity dates, and SHA-256 fingerprint.',
			keywords: ['x509', 'ssl', 'tls', 'pem', 'certificate', 'crt', 'asn1', 'fingerprint'],
			seoTitle: 'X.509 SSL/TLS PEM Certificate Decoder | OxideKit',
			seoDescription:
				'Decode PEM SSL/TLS certificates locally in your browser to inspect subject, issuer, SANs, expiry, and SHA-256 fingerprint.',
			usageSteps: [
				'Paste a -----BEGIN CERTIFICATE----- PEM block.',
				'Inspect subject, issuer, SANs, expiration status, and SHA-256 fingerprint locally.'
			],
			relatedSlugs: ['jwt-decoder', 'hash-generator', 'crypto-cipher']
		},
		{
			slug: 'id-generator',
			name: 'ULID / NanoID / UUID v7',
			shortName: 'ULID / NanoID',
			category: 'security',
			description: 'Generate sortable ULIDs, RFC 9562 UUID v7, NanoIDs, and decode timestamps.',
			keywords: ['ulid', 'nanoid', 'uuidv7', 'uuid', 'id', 'sortable', 'timestamp'],
			seoTitle: 'ULID, NanoID & UUID v7 Generator | OxideKit',
			seoDescription:
				'Generate cryptographically random ULIDs, UUID v7, and custom NanoIDs locally and inspect embedded timestamps.',
			usageSteps: [
				'Select ULID, UUID v7, or NanoID and choose the batch count.',
				'Paste any ULID or UUID v7 below to decode its embedded creation timestamp.'
			],
			relatedSlugs: ['uuid-generator', 'timestamp-converter', 'password-generator']
		},
		{
			slug: 'crypto-cipher',
			name: 'AES-GCM & HMAC',
			shortName: 'AES-GCM / HMAC',
			category: 'security',
			description: 'Encrypt/decrypt text with AES-256-GCM and sign webhooks with HMAC-SHA256/512.',
			keywords: ['aes', 'aes-gcm', 'encrypt', 'decrypt', 'hmac', 'webhook', 'crypto'],
			seoTitle: 'AES-256-GCM Encryptor & HMAC Signer | OxideKit',
			seoDescription:
				'Encrypt and decrypt text using Web Crypto AES-256-GCM (PBKDF2) and generate HMAC-SHA256/384/512 webhook signatures locally.',
			usageSteps: [
				'Choose AES-GCM Encrypt/Decrypt or HMAC Signer mode.',
				'All cryptographic operations run locally via Web Crypto API — secrets are never stored.'
			],
			relatedSlugs: ['hash-generator', 'jwt-decoder', 'password-generator']
		},
		{
			slug: 'contrast-checker',
			name: 'WCAG Contrast Checker',
			shortName: 'Contrast',
			category: 'frontend-media',
			description: 'Check WCAG 2.1 AA/AAA color contrast ratios between foreground and background.',
			keywords: ['wcag', 'contrast', 'a11y', 'accessibility', 'color', 'aa', 'aaa'],
			seoTitle: 'WCAG 2.1 Color Contrast Checker (AA/AAA) | OxideKit',
			seoDescription:
				'Calculate WCAG 2.1 contrast ratios and test AA/AAA compliance for normal and large text locally.',
			usageSteps: [
				'Pick or enter foreground and background HEX colors.',
				'Review live contrast ratio and AA/AAA pass badges.'
			],
			relatedSlugs: ['color-converter', 'css-clamp', 'svg-preview']
		},
		{
			slug: 'css-clamp',
			name: 'CSS clamp() & PX ↔ REM',
			shortName: 'CSS clamp()',
			category: 'frontend-media',
			description: 'Generate fluid CSS clamp() typography formulas and convert PX ↔ REM.',
			keywords: ['css', 'clamp', 'fluid', 'typography', 'px', 'rem', 'viewport', 'responsive'],
			seoTitle: 'CSS clamp() Fluid Calculator & PX/REM Converter | OxideKit',
			seoDescription:
				'Generate responsive CSS clamp() formulas from min/max viewport widths and convert PX to REM locally.',
			usageSteps: [
				'Enter min/max sizes (px) and min/max viewport widths (px).',
				'Copy the generated clamp() expression or convert quick PX/REM values.'
			],
			relatedSlugs: ['contrast-checker', 'color-converter', 'svg-preview']
		},
		{
			slug: 'image-base64',
			name: 'Image ↔ Base64 / Data URI',
			shortName: 'Image Base64',
			category: 'encoding',
			description: 'Encode images to Base64 Data URIs or decode Data URIs to preview and download.',
			keywords: ['image', 'base64', 'data-uri', 'png', 'webp', 'svg', 'css', 'encode'],
			seoTitle: 'Image to Base64 & Data URI Converter | OxideKit',
			seoDescription:
				'Convert PNG, JPEG, WebP, or SVG images to Base64 Data URIs and CSS/HTML snippets 100% locally.',
			usageSteps: [
				'Upload an image file or paste a data:image/*;base64,... string.',
				'Copy the Data URI, CSS url(), or HTML <img> snippet.'
			],
			relatedSlugs: ['base64', 'svg-preview', 'qr-code']
		},
		{
			slug: 'og-meta',
			name: 'Open Graph & Meta Preview',
			shortName: 'OG Meta Tags',
			category: 'frontend-media',
			description: 'Generate Open Graph & Twitter Card meta tags with live social card preview.',
			keywords: ['og', 'open-graph', 'meta', 'seo', 'twitter', 'social', 'preview', 'html'],
			seoTitle: 'Open Graph & Twitter Card Meta Tag Generator | OxideKit',
			seoDescription:
				'Build SEO meta tags, Open Graph, and Twitter Card markup with live social link preview locally.',
			usageSteps: [
				'Fill in page title, description, canonical URL, and preview image URL.',
				'Inspect the social card preview and copy the escaped HTML <meta> tags.'
			],
			relatedSlugs: ['url-parser', 'html-entities', 'http-headers']
		},
		{
			slug: 'pkce-generator',
			name: 'OAuth2 PKCE Generator',
			shortName: 'OAuth2 PKCE',
			category: 'security',
			description: 'Generate RFC 7636 code_verifier and S256 code_challenge pairs locally.',
			keywords: ['pkce', 'oauth', 'oauth2', 'oidc', 's256', 'code_challenge', 'code_verifier'],
			seoTitle: 'OAuth 2.0 PKCE Code Verifier & S256 Challenge Generator | OxideKit',
			seoDescription:
				'Generate RFC 7636 PKCE code_verifier and SHA-256 code_challenge pairs locally using Web Crypto API.',
			usageSteps: [
				'Click Regenerate or enter an existing code_verifier (43–128 chars).',
				'Copy the S256 code_challenge or ready-to-use OAuth query parameters.'
			],
			relatedSlugs: ['jwt-decoder', 'crypto-cipher', 'id-generator']
		},
		{
			slug: 'data-to-sql',
			name: 'JSON / CSV → SQL & Markdown',
			shortName: 'Data → SQL/MD',
			category: 'codegen',
			description: 'Convert JSON arrays or CSV into SQL INSERT statements and Markdown tables.',
			keywords: ['sql', 'insert', 'markdown', 'table', 'json', 'csv', 'postgres', 'mysql'],
			seoTitle: 'JSON & CSV to SQL INSERT and Markdown Table | OxideKit',
			seoDescription:
				'Convert JSON arrays or CSV datasets into escaped PostgreSQL/MySQL/SQLite INSERT statements and Markdown tables locally.',
			usageSteps: [
				'Paste a JSON array of objects or CSV with a header row.',
				'Choose table name, SQL dialect, and copy SQL INSERT or Markdown table.'
			],
			relatedSlugs: ['json-csv', 'sql-formatter', 'markdown-preview']
		},
		{
			slug: 'hex-binary',
			name: 'Hex / Binary / ASCII',
			shortName: 'Hex & Binary',
			category: 'encoding',
			description: 'Convert UTF-8 text to Hex, Hex Dump, 8-bit Binary, and Decimal bytes.',
			keywords: ['hex', 'binary', 'ascii', 'hexdump', 'bytes', 'utf8', 'encode'],
			seoTitle: 'Hex, Binary, ASCII & Hex Dump Converter | OxideKit',
			seoDescription:
				'Convert between UTF-8 text, hexadecimal, 8-bit binary, decimal bytes, and formatted hex dumps locally.',
			usageSteps: [
				'Choose Text, Hex, or Binary input mode.',
				'Inspect synchronized Hex, Binary, Decimal, and 16-byte Hex Dump outputs.'
			],
			relatedSlugs: ['base64', 'unicode-inspector', 'number-base']
		},
		{
			slug: 'basic-auth',
			name: 'HTTP Basic Auth',
			shortName: 'Basic Auth',
			category: 'security',
			description: 'Encode username:password into Authorization: Basic headers or decode tokens.',
			keywords: ['basic', 'auth', 'http', 'header', 'authorization', 'base64', 'curl'],
			seoTitle: 'HTTP Basic Auth Header Generator & Decoder | OxideKit',
			seoDescription:
				'Encode username and password into HTTP Authorization: Basic headers and cURL snippets or decode Basic tokens locally.',
			usageSteps: [
				'Switch between Encode and Decode mode.',
				'Credentials stay in memory only and are never saved to browser storage.'
			],
			relatedSlugs: ['http-headers', 'curl-converter', 'base64']
		},
		{
			slug: 'world-clock',
			name: 'World Clock & Timezones',
			shortName: 'World Clock',
			category: 'network-time',
			description: 'Compare any instant or live clock across UTC, Vietnam, US, EU, and APAC zones.',
			keywords: ['timezone', 'world', 'clock', 'utc', 'iso', 'vietnam', 'pst', 'est'],
			seoTitle: 'Developer Timezone Matrix & World Clock | OxideKit',
			seoDescription:
				'Compare live or custom timestamps across UTC, Vietnam, Singapore, Tokyo, London, Berlin, New York, and San Francisco.',
			usageSteps: [
				'View live synchronized timezones or pause to scrub any custom Unix/ISO timestamp.',
				'Click Copy on any timezone row to grab its formatted timestamp.'
			],
			relatedSlugs: ['timestamp-converter', 'cron-parser', 'id-generator']
		},
		{
			slug: 'token-counter',
			name: 'LLM Token Counter & Cost',
			shortName: 'Token Counter',
			category: 'text-string',
			popular: true,
			description:
				'Estimate LLM token counts, context window usage, and API costs locally for GPT-4o, Claude, Gemini, and Llama.',
			keywords: [
				'token',
				'counter',
				'llm',
				'openai',
				'gpt',
				'claude',
				'gemini',
				'llama',
				'prompt',
				'cost',
				'bpe'
			],
			seoTitle: 'LLM Token Counter & API Cost Calculator (100% Local) | OxideKit',
			seoDescription:
				'Count LLM tokens and estimate prompt costs for GPT-4o, Claude, Gemini, and Llama locally in your browser without sending prompts to any server.',
			usageSteps: [
				'Paste your prompt, system instructions, or JSON payload into the editor.',
				'Adjust expected output tokens to compare context usage and estimated USD cost across models.'
			],
			relatedSlugs: ['text-counter', 'json-formatter', 'markdown-preview']
		},
		{
			slug: 'json-to-zod',
			name: 'JSON → Zod Schema',
			shortName: 'JSON → Zod',
			category: 'codegen',
			popular: true,
			description:
				'Generate type-safe Zod validation schemas and z.infer TypeScript types directly from JSON payloads.',
			keywords: ['json', 'zod', 'schema', 'typescript', 'validation', 'ts', 'infer', 'codegen'],
			seoTitle: 'JSON to Zod Schema Generator Online | OxideKit',
			seoDescription:
				'Convert JSON objects and arrays into clean Zod schemas with email, UUID, URL, datetime refinements and z.infer TypeScript types locally.',
			usageSteps: [
				'Paste any JSON API response or config object.',
				'Toggle format inference (.email, .uuid, .url, .datetime), strict mode, and z.infer type export.'
			],
			relatedSlugs: ['json-to-ts', 'json-schema', 'json-formatter']
		},
		{
			slug: 'oklch-converter',
			name: 'OKLCH Color & Palette',
			shortName: 'OKLCH Color',
			category: 'frontend-media',
			popular: true,
			description:
				'Convert HEX, RGB, and HSL to perceptual OKLCH and generate 11-step Tailwind CSS v4 @theme color scales.',
			keywords: [
				'oklch',
				'color',
				'hex',
				'tailwind',
				'v4',
				'palette',
				'oklab',
				'theme',
				'gamut',
				'css'
			],
			seoTitle: 'OKLCH Color Converter & Tailwind v4 Palette Generator | OxideKit',
			seoDescription:
				'Convert HEX, RGB, and HSL colors to OKLCH with sRGB gamut checks and generate 50–950 Tailwind CSS v4 @theme palettes locally.',
			usageSteps: [
				'Enter any HEX, RGB, HSL, or OKLCH color or tweak the L / C / H sliders.',
				'Copy individual CSS values or the complete 50–950 Tailwind v4 @theme palette.'
			],
			relatedSlugs: ['color-converter', 'contrast-checker', 'css-clamp']
		},
		{
			slug: 'mermaid-preview',
			name: 'Mermaid Live Preview',
			shortName: 'Mermaid Preview',
			category: 'frontend-media',
			popular: true,
			description:
				'Render Mermaid flowcharts, sequence, ER, state, and class diagrams locally with SVG and PNG export.',
			keywords: [
				'mermaid',
				'diagram',
				'flowchart',
				'sequence',
				'erd',
				'svg',
				'png',
				'chart',
				'live',
				'editor'
			],
			seoTitle: 'Mermaid Live Editor & SVG/PNG Exporter (Local) | OxideKit',
			seoDescription:
				'Preview Mermaid flowcharts, sequence, ER, and state diagrams locally in your browser with strict XSS sanitization and one-click SVG/PNG export.',
			usageSteps: [
				'Pick a diagram preset or paste Mermaid syntax in the editor.',
				'Inspect the live vector diagram and download it as SVG or high-DPI PNG.'
			],
			relatedSlugs: ['svg-preview', 'markdown-preview', 'docker-compose']
		},
		{
			slug: 'jsonpath',
			name: 'JSONPath Evaluator',
			shortName: 'JSONPath',
			category: 'json-data',
			popular: true,
			description:
				'Query and filter JSON documents using JSONPath expressions (wildcards, slices, recursive descent, filters).',
			keywords: ['jsonpath', 'json', 'query', 'filter', 'jq', 'extract', 'path', 'api'],
			seoTitle: 'JSONPath Evaluator & Online Query Tester | OxideKit',
			seoDescription:
				'Test JSONPath expressions with wildcards, array slices, recursive descent (..), and filter predicates locally in your browser.',
			usageSteps: [
				'Paste a JSON payload and enter a JSONPath query starting with $.',
				'Inspect matched values and normalized JSONPath locations in real time.'
			],
			relatedSlugs: ['json-tree', 'json-formatter', 'json-diff']
		},
		{
			slug: 'csp-generator',
			name: 'CSP Builder & Analyzer',
			shortName: 'CSP Builder',
			category: 'security',
			description:
				'Build Content-Security-Policy headers for Vercel/Nginx/HTML and audit existing CSP policies for XSS risks.',
			keywords: [
				'csp',
				'content-security-policy',
				'security',
				'header',
				'xss',
				'audit',
				'vercel',
				'nginx'
			],
			seoTitle: 'CSP Header Generator & Security Policy Analyzer | OxideKit',
			seoDescription:
				'Build strict Content-Security-Policy headers and audit existing CSP rules for unsafe-inline, unsafe-eval, and wildcard risks locally.',
			usageSteps: [
				'Start from a security preset or parse an existing Content-Security-Policy header.',
				'Review the automated security grade and copy ready-to-deploy HTTP, Vercel, Nginx, or <meta> snippets.'
			],
			relatedSlugs: ['http-headers', 'x509-decoder', 'og-meta']
		},
		{
			slug: 'image-converter',
			name: 'Image Converter & Compressor',
			shortName: 'Image Converter',
			category: 'frontend-media',
			popular: true,
			description:
				'Convert and compress PNG, JPEG, and WebP images 100% locally using Browser Canvas — zero uploads.',
			keywords: [
				'image',
				'compress',
				'convert',
				'webp',
				'png',
				'jpeg',
				'jpg',
				'resize',
				'optimize',
				'offline'
			],
			seoTitle: 'Local Image Converter & Compressor (PNG / JPG / WebP) | OxideKit',
			seoDescription:
				'Convert PNG, JPEG, and WebP images and reduce file size 100% locally in your browser using Canvas API without uploading files to any server.',
			usageSteps: [
				'Drop or select an image file (never leaves your device).',
				'Choose WebP, JPEG, or PNG, adjust quality or max width, and download the optimized result.'
			],
			relatedSlugs: ['image-base64', 'svg-preview', 'qr-code']
		},
		{
			slug: 'totp-generator',
			name: 'TOTP / 2FA Authenticator',
			shortName: 'TOTP / 2FA',
			category: 'security',
			description:
				'Generate real-time 6/8-digit TOTP codes from Base32 secrets or otpauth:// URIs.',
			keywords: ['totp', '2fa', 'otp', 'authenticator', 'mfa', 'otpauth', 'hmac'],
			seoTitle: 'TOTP & 2FA Code Generator | OxideKit',
			seoDescription:
				'Generate RFC 6238 TOTP 2FA codes locally in your browser using Web Crypto HMAC without sending secrets anywhere.',
			usageSteps: [
				'Paste a Base32 secret or otpauth://totp/... URI.',
				'Inspect the live 6/8-digit TOTP code and countdown timer.'
			],
			relatedSlugs: ['jwt-decoder', 'crypto-cipher', 'pkce-generator']
		},
		{
			slug: 'keypair-generator',
			name: 'RSA / ECDSA Keypair Generator',
			shortName: 'Keypair Gen',
			category: 'security',
			description:
				'Generate RSA, ECDSA, and Ed25519 keypairs in PEM, JWK, and JWKS formats locally.',
			keywords: ['rsa', 'ecdsa', 'ed25519', 'keypair', 'pem', 'jwk', 'jwks', 'public key'],
			seoTitle: 'RSA, ECDSA & Ed25519 Keypair Generator (PEM / JWK / JWKS) | OxideKit',
			seoDescription:
				'Generate cryptographic public/private keypairs locally using Web Crypto API and export as PEM, JWK, or JWKS.',
			usageSteps: [
				'Select RSA-2048, RSA-4096, ES256, ES384, or Ed25519.',
				'Copy or download the generated Public/Private PEM, JWK, or JWKS.'
			],
			relatedSlugs: ['jwt-decoder', 'x509-decoder', 'crypto-cipher']
		},
		{
			slug: 'webhook-verifier',
			name: 'Webhook Signature Verifier',
			shortName: 'Webhook Verify',
			category: 'security',
			description:
				'Sign and verify HMAC webhook signatures for GitHub, Stripe, Slack, and generic APIs.',
			keywords: ['webhook', 'hmac', 'stripe', 'github', 'slack', 'signature', 'sha256'],
			seoTitle: 'Webhook Signature Verifier (GitHub / Stripe / Slack) | OxideKit',
			seoDescription:
				'Verify and generate HMAC-SHA256 webhook signatures locally in your browser for GitHub, Stripe, and Slack.',
			usageSteps: [
				'Choose GitHub, Stripe, Slack, or Generic HMAC.',
				'Paste payload, secret, and signature header to verify or generate a test signature.'
			],
			relatedSlugs: ['crypto-cipher', 'hash-generator', 'jwt-decoder']
		},
		{
			slug: 'json-to-model',
			name: 'JSON → Go / Rust / Python',
			shortName: 'JSON → Model',
			category: 'codegen',
			description:
				'Convert JSON payloads into Go structs, Rust serde structs, or Python Pydantic models.',
			keywords: [
				'json',
				'go',
				'golang',
				'rust',
				'serde',
				'python',
				'pydantic',
				'dataclass',
				'struct'
			],
			seoTitle: 'JSON to Go, Rust & Python Model Generator | OxideKit',
			seoDescription:
				'Generate idiomatic Go structs, Rust serde structs, and Python Pydantic/dataclass models from JSON locally.',
			usageSteps: [
				'Paste sample JSON on the left and choose Go, Rust, or Python.',
				'Copy the generated struct/class definitions.'
			],
			relatedSlugs: ['json-to-ts', 'json-to-zod', 'json-schema']
		},
		{
			slug: 'mock-data-generator',
			name: 'Mock Data Generator',
			shortName: 'Mock Data',
			category: 'json-data',
			description:
				'Generate realistic fake datasets (UUID, email, name, date) as JSON, CSV, or SQL.',
			keywords: ['mock', 'fake', 'seed', 'data', 'json', 'csv', 'sql', 'generator'],
			seoTitle: 'Mock Data Generator (JSON / CSV / SQL) | OxideKit',
			seoDescription:
				'Generate realistic CSPRNG-backed mock datasets in JSON, CSV, or SQL INSERT format locally in your browser.',
			usageSteps: [
				'Configure columns, row count, and output format (JSON, CSV, or SQL).',
				'Click Regenerate or Copy/Download the generated dataset.'
			],
			relatedSlugs: ['data-to-sql', 'json-csv', 'id-generator']
		},
		{
			slug: 'semver-tester',
			name: 'Semver Range Tester',
			shortName: 'Semver Tester',
			category: 'network-time',
			description:
				'Test semantic versions against ^, ~, and comparator ranges and sort version lists.',
			keywords: ['semver', 'version', 'npm', 'caret', 'tilde', 'range', 'sort'],
			seoTitle: 'Semver Range Tester & Version Sorter | OxideKit',
			seoDescription:
				'Check if semantic versions satisfy ^, ~, or comparator ranges and sort version lists locally.',
			usageSteps: [
				'Enter a version and a Semver range (e.g. ^1.2.0 or >=2.0.0 <3.0.0).',
				'Paste multiple versions below to sort ascending or descending.'
			],
			relatedSlugs: ['cron-parser', 'regex-tester', 'line-tools']
		},
		{
			slug: 'gitignore-generator',
			name: '.gitignore Generator',
			shortName: '.gitignore Gen',
			category: 'network-time',
			description:
				'Combine and deduplicate .gitignore templates for Node, SvelteKit, Go, Rust, Python, and IDEs.',
			keywords: ['gitignore', 'git', 'node', 'python', 'rust', 'go', 'docker', 'vscode'],
			seoTitle: '.gitignore Generator | OxideKit',
			seoDescription:
				'Build clean, deduplicated .gitignore files for Node.js, SvelteKit, Next.js, Go, Rust, Python, Docker, and IDEs.',
			usageSteps: [
				'Select your languages, frameworks, OS, and IDE presets.',
				'Add any custom patterns and copy or download .gitignore.'
			],
			relatedSlugs: ['docker-compose', 'env-json', 'chmod']
		},
		{
			slug: 'svg-optimizer',
			name: 'SVG Optimizer',
			shortName: 'SVG Optimizer',
			category: 'frontend-media',
			description:
				'Minify SVG markup by stripping metadata, comments, editor attributes, and extra precision.',
			keywords: ['svg', 'optimize', 'minify', 'svgo', 'compress', 'vector'],
			seoTitle: 'SVG Optimizer & Minifier | OxideKit',
			seoDescription:
				'Optimize and minify SVG files locally by removing XML declarations, comments, metadata, and redundant decimals.',
			usageSteps: [
				'Paste raw SVG markup or upload an .svg file.',
				'Toggle optimization rules and copy or download the smaller SVG.'
			],
			relatedSlugs: ['svg-preview', 'image-converter', 'image-base64']
		},
		{
			slug: 'css-shadow-generator',
			name: 'CSS Shadow & Gradient',
			shortName: 'Shadow / Gradient',
			category: 'frontend-media',
			description:
				'Build multi-layer CSS box-shadows and gradients with live preview and Tailwind classes.',
			keywords: ['css', 'box-shadow', 'gradient', 'tailwind', 'design', 'shadow'],
			seoTitle: 'CSS Box-Shadow & Gradient Generator | OxideKit',
			seoDescription:
				'Visually design multi-layer CSS box-shadows and linear/radial gradients and copy Plain CSS or Tailwind classes.',
			usageSteps: [
				'Adjust shadow layers or gradient stops with live preview.',
				'Copy the generated CSS rule or Tailwind arbitrary class.'
			],
			relatedSlugs: ['oklch-converter', 'css-clamp', 'color-converter']
		},
		{
			slug: 'favicon-generator',
			name: 'Favicon Pack Generator',
			shortName: 'Favicon Gen',
			category: 'frontend-media',
			description: 'Generate 16–512px PNG favicons, HTML link tags, and site.webmanifest locally.',
			keywords: ['favicon', 'icon', 'png', 'webmanifest', 'apple-touch-icon', 'pwa'],
			seoTitle: 'Local Favicon Pack & Webmanifest Generator | OxideKit',
			seoDescription:
				'Create PNG favicons (16, 32, 180, 192, 512px), HTML meta tags, and site.webmanifest 100% locally via Canvas.',
			usageSteps: [
				'Upload an image or customize a monogram/emoji icon.',
				'Download PNG sizes and copy the HTML tags and site.webmanifest.'
			],
			relatedSlugs: ['image-converter', 'svg-preview', 'og-meta']
		},
		{
			slug: 'slug-generator',
			name: 'Slug & Filename Sanitizer',
			shortName: 'Slug Generator',
			category: 'text-string',
			description: 'Convert Unicode and Vietnamese text into clean URL slugs and safe filenames.',
			keywords: ['slug', 'url', 'vietnamese', 'transliterate', 'sanitize', 'filename', 'seo'],
			seoTitle: 'URL Slug & Filename Sanitizer | OxideKit',
			seoDescription:
				'Convert titles with Unicode or Vietnamese diacritics into clean SEO-friendly URL slugs and safe filenames.',
			usageSteps: [
				'Type or paste titles (supports Vietnamese diacritics and Unicode).',
				'Choose separator, case, and max length, then copy the generated slug.'
			],
			relatedSlugs: ['case-converter', 'url-encoder', 'text-counter']
		},
		{
			slug: 'markdown-table',
			name: 'Markdown Table Builder',
			shortName: 'MD Table',
			category: 'text-string',
			description: 'Convert CSV/TSV or pipe-delimited text into aligned Markdown tables.',
			keywords: ['markdown', 'table', 'csv', 'tsv', 'align', 'formatter'],
			seoTitle: 'Markdown Table Generator from CSV / TSV | OxideKit',
			seoDescription:
				'Convert CSV or TSV data into cleanly padded and aligned Markdown tables locally in your browser.',
			usageSteps: [
				'Paste CSV, TSV, or pipe-delimited rows.',
				'Choose per-column alignment (left, center, right) and copy the Markdown table.'
			],
			relatedSlugs: ['markdown-preview', 'json-csv', 'line-tools']
		}
	] as Omit<ToolDefinition, 'route'>[]
).map((t) => ({ ...t, route: `/${t.slug}` }));

export const SITE_URL = 'https://oxidekit.vercel.app';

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
