import { describe, expect, it } from 'vitest';
import { evaluateRegexSync, sanitizeFlags } from './engine';

describe('regex-tester engine', () => {
	it('finds multiple matches with numbered and named capture groups', () => {
		const res = evaluateRegexSync({
			pattern: '(?<user>[a-z]+)@(?<domain>[a-z]+\\.[a-z]+)',
			flags: 'gi',
			text: 'Contact alice@example.com or bob@devspace.io'
		});
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.matches).toHaveLength(2);
			expect(res.value.matches[0].namedGroups).toEqual({ user: 'alice', domain: 'example.com' });
			expect(res.value.matches[1].groups).toEqual(['bob', 'devspace.io']);
		}
	});

	it('handles zero-length matches without infinite loops', () => {
		const res = evaluateRegexSync({ pattern: 'a*', flags: 'g', text: 'bbb' });
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.matches.length).toBeGreaterThan(0);
		}
	});

	it('computes replacement preview when replacement is provided', () => {
		const res = evaluateRegexSync({
			pattern: '(\\d+)',
			flags: 'g',
			text: 'Item 12 and 34',
			replacement: '#$1'
		});
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.replaced).toBe('Item #12 and #34');
		}
	});

	it('returns syntax errors cleanly and sanitizes invalid flags', () => {
		expect(sanitizeFlags('ggixz')).toBe('gi');
		expect(evaluateRegexSync({ pattern: '[unclosed', flags: 'g', text: 'abc' }).ok).toBe(false);
	});
});
