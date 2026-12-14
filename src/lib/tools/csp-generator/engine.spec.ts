import { describe, expect, it } from 'vitest';
import { auditCsp, buildCspHeader, CSP_PRESETS, formatCspOutputs, parseCspHeader } from './engine';

describe('CSP Builder & Analyzer Engine', () => {
	it('builds and parses CSP headers cleanly', () => {
		const header = buildCspHeader(CSP_PRESETS.strict);
		expect(header).toContain("default-src 'none'");
		expect(header).toContain("object-src 'none'");
		expect(header).toContain('upgrade-insecure-requests');

		const parsed = parseCspHeader(`Content-Security-Policy: ${header}`);
		expect(parsed.ok).toBe(true);
		if (!parsed.ok) return;
		expect(parsed.value['script-src']).toEqual(["'self'"]);
	});

	it('grades strict policies as A+ and flags unsafe-inline/unsafe-eval', () => {
		const strictAudit = auditCsp(CSP_PRESETS.strict);
		expect(strictAudit.grade).toBe('A+');
		expect(strictAudit.findings).toHaveLength(0);

		const weakAudit = auditCsp({
			'default-src': ['*'],
			'script-src': ["'self'", "'unsafe-inline'", "'unsafe-eval'", 'http://cdn.example.com']
		});
		expect(weakAudit.grade).toBe('D');
		expect(weakAudit.findings.some((f) => f.severity === 'high')).toBe(true);
	});

	it('generates HTTP, meta tag, vercel.json, and nginx snippets', () => {
		const outputs = formatCspOutputs("default-src 'self'");
		expect(outputs.header).toBe("Content-Security-Policy: default-src 'self'");
		expect(outputs.metaTag).toContain('http-equiv="Content-Security-Policy"');
		expect(outputs.nginx).toContain('add_header Content-Security-Policy');
	});
});
