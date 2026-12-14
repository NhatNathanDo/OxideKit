import type { ToolResult } from '../types';

export type CspDirectiveName =
	| 'default-src'
	| 'script-src'
	| 'style-src'
	| 'img-src'
	| 'font-src'
	| 'connect-src'
	| 'frame-ancestors'
	| 'base-uri'
	| 'object-src'
	| 'form-action'
	| 'upgrade-insecure-requests';

export type CspDirectives = Record<string, string[] | undefined>;

export interface CspFinding {
	severity: 'high' | 'medium' | 'info';
	directive: string;
	message: string;
}

export interface CspAuditResult {
	grade: 'A+' | 'A' | 'B' | 'C' | 'D';
	findings: CspFinding[];
}

export interface CspFormattedOutputs {
	header: string;
	metaTag: string;
	vercelJson: string;
	nginx: string;
}

export const CSP_DIRECTIVE_LIST: ReadonlyArray<{
	name: CspDirectiveName;
	description: string;
	valueless?: boolean;
}> = [
	{ name: 'default-src', description: 'Fallback policy for fetch directives.' },
	{ name: 'script-src', description: 'Valid sources for JavaScript execution.' },
	{ name: 'style-src', description: 'Valid sources for stylesheets.' },
	{ name: 'img-src', description: 'Valid sources for images and favicons.' },
	{ name: 'font-src', description: 'Valid sources for web fonts.' },
	{ name: 'connect-src', description: 'Valid endpoints for fetch, XHR, and WebSockets.' },
	{ name: 'frame-ancestors', description: 'Controls which origins can embed this page.' },
	{ name: 'base-uri', description: 'Restricts URLs allowed in the <base> element.' },
	{ name: 'object-src', description: 'Restricts legacy plugins (<object>, <embed>).' },
	{ name: 'form-action', description: 'Restricts URLs allowed as form submission targets.' },
	{
		name: 'upgrade-insecure-requests',
		description: 'Automatically upgrades HTTP subresources to HTTPS.',
		valueless: true
	}
];

export const CSP_PRESETS: Record<'strict' | 'sveltekit' | 'static', CspDirectives> = {
	strict: {
		'default-src': ["'none'"],
		'script-src': ["'self'"],
		'style-src': ["'self'"],
		'img-src': ["'self'", 'data:'],
		'font-src': ["'self'"],
		'connect-src': ["'self'"],
		'frame-ancestors': ["'none'"],
		'base-uri': ["'self'"],
		'object-src': ["'none'"],
		'form-action': ["'self'"],
		'upgrade-insecure-requests': []
	},
	sveltekit: {
		'default-src': ["'self'"],
		'script-src': ["'self'", 'https://cloud.umami.is'],
		'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
		'img-src': ["'self'", 'data:', 'blob:'],
		'font-src': ["'self'", 'https://fonts.gstatic.com'],
		'connect-src': ["'self'", 'https://api-gateway.umami.dev'],
		'frame-ancestors': ["'none'"],
		'base-uri': ["'self'"],
		'object-src': ["'none'"],
		'upgrade-insecure-requests': []
	},
	static: {
		'default-src': ["'self'"],
		'script-src': ["'self'"],
		'style-src': ["'self'", "'unsafe-inline'"],
		'img-src': ["'self'", 'data:', 'https:'],
		'frame-ancestors': ["'none'"],
		'base-uri': ["'self'"],
		'object-src': ["'none'"]
	}
};

export function buildCspHeader(directives: CspDirectives): string {
	const parts: string[] = [];
	for (const [name, sources] of Object.entries(directives)) {
		if (!sources) continue;
		const cleanName = name.trim().toLowerCase();
		if (!cleanName) continue;
		if (cleanName === 'upgrade-insecure-requests') {
			parts.push(cleanName);
			continue;
		}
		const cleanSources = sources.map((s) => s.trim()).filter(Boolean);
		if (cleanSources.length > 0) {
			parts.push(`${cleanName} ${cleanSources.join(' ')}`);
		}
	}
	return parts.join('; ');
}

export function parseCspHeader(raw: string): ToolResult<CspDirectives> {
	const cleaned = raw.trim().replace(/^content-security-policy(?:-report-only)?\s*:\s*/i, '');
	if (!cleaned) {
		return { ok: false, error: 'Paste a Content-Security-Policy header value to parse.' };
	}

	const directives: CspDirectives = {};
	const segments = cleaned
		.split(';')
		.map((s) => s.trim())
		.filter(Boolean);

	for (const seg of segments) {
		const tokens = seg.split(/\s+/).filter(Boolean);
		const name = tokens[0]?.toLowerCase();
		if (!name || !/^[a-z0-9-]+$/.test(name)) {
			return { ok: false, error: `Invalid CSP directive name "${tokens[0] ?? ''}".` };
		}
		directives[name] = tokens.slice(1);
	}

	return { ok: true, value: directives };
}

export function auditCsp(directives: CspDirectives): CspAuditResult {
	const findings: CspFinding[] = [];
	const scriptSrc = directives['script-src'] ?? directives['default-src'] ?? [];
	const defaultSrc = directives['default-src'] ?? [];

	if (!directives['default-src']) {
		findings.push({
			severity: 'medium',
			directive: 'default-src',
			message: 'Missing default-src fallback directive.'
		});
	}

	if (scriptSrc.includes("'unsafe-eval'")) {
		findings.push({
			severity: 'high',
			directive: 'script-src',
			message: "'unsafe-eval' allows eval()/Function() and weakens XSS protection."
		});
	}

	if (scriptSrc.includes("'unsafe-inline'")) {
		findings.push({
			severity: 'high',
			directive: 'script-src',
			message:
				"'unsafe-inline' in script-src permits injected inline scripts (prefer nonces or hashes)."
		});
	}

	if (scriptSrc.includes('*') || defaultSrc.includes('*')) {
		findings.push({
			severity: 'high',
			directive: 'script-src',
			message: 'Wildcard "*" allows loading scripts from any arbitrary host.'
		});
	}

	for (const [dir, values] of Object.entries(directives)) {
		if (!values) continue;
		if (values.some((v) => v === 'http:' || v.startsWith('http://'))) {
			findings.push({
				severity: 'medium',
				directive: dir,
				message: `Allows insecure http:// origin in ${dir}.`
			});
		}
	}

	const objSrc = directives['object-src'];
	if (!objSrc || !objSrc.includes("'none'")) {
		findings.push({
			severity: 'medium',
			directive: 'object-src',
			message: "Set object-src 'none' to block legacy Flash/plugin execution."
		});
	}

	if (!directives['base-uri']) {
		findings.push({
			severity: 'info',
			directive: 'base-uri',
			message: "Add base-uri 'self' or 'none' to prevent <base> tag hijacking."
		});
	}

	if (!directives['frame-ancestors']) {
		findings.push({
			severity: 'info',
			directive: 'frame-ancestors',
			message: "Add frame-ancestors 'none' to prevent clickjacking."
		});
	}

	const highCount = findings.filter((f) => f.severity === 'high').length;
	const medCount = findings.filter((f) => f.severity === 'medium').length;

	let grade: CspAuditResult['grade'] = 'A+';
	if (highCount >= 2) grade = 'D';
	else if (highCount === 1) grade = 'C';
	else if (medCount >= 2) grade = 'B';
	else if (medCount === 1) grade = 'A';

	return { grade, findings };
}

export function formatCspOutputs(header: string): CspFormattedOutputs {
	const escapedAttr = header.replace(/"/g, '&quot;');
	return {
		header: `Content-Security-Policy: ${header}`,
		metaTag: `<meta http-equiv="Content-Security-Policy" content="${escapedAttr}" />`,
		vercelJson: JSON.stringify(
			{
				key: 'Content-Security-Policy',
				value: header
			},
			null,
			2
		),
		nginx: `add_header Content-Security-Policy "${header.replace(/"/g, '\\"')}" always;`
	};
}
