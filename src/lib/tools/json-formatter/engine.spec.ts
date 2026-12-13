import { describe, expect, it } from 'vitest';
import { formatJson, minifyJson, validateJson } from './engine';

describe('json-formatter engine', () => {
	it('formats minified JSON with 2-space indent by default', () => {
		const res = formatJson('{"b":1,"a":[2,3]}');
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value).toBe('{\n  "b": 1,\n  "a": [\n    2,\n    3\n  ]\n}');
			expect(res.meta?.outputBytes).toBeGreaterThan(res.meta?.inputBytes ?? 0);
		}
	});

	it('supports 4-space, tab indent, and recursive key sorting', () => {
		const res = formatJson('{"z":1,"a":{"d":4,"b":2}}', { indent: 'tab', sortKeys: true });
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value).toBe('{\n\t"a": {\n\t\t"b": 2,\n\t\t"d": 4\n\t},\n\t"z": 1\n}');
		}
	});

	it('minifies formatted JSON and calculates byte reduction', () => {
		const pretty = '{\n  "name": "OxideKit",\n  "emoji": "🚀"\n}';
		const res = minifyJson(pretty);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value).toBe('{"name":"OxideKit","emoji":"🚀"}');
			expect(res.meta?.outputBytes).toBeLessThan(res.meta?.inputBytes ?? 999);
		}
	});

	it('returns empty output cleanly on whitespace input', () => {
		const res = formatJson('   \n  ');
		expect(res).toEqual({
			ok: true,
			value: '',
			meta: { inputBytes: 0, outputBytes: 0, valid: true }
		});
	});

	it('reports syntax errors on malformed JSON', () => {
		const res = formatJson('{\n  "a": 1,\n}');
		expect(res.ok).toBe(false);
		if (!res.ok) {
			expect(res.error.length).toBeGreaterThan(0);
		}
	});

	it('validates JSON types accurately', () => {
		expect(validateJson('[1,2,3]')).toEqual({ ok: true, value: { valid: true, type: 'array' } });
		expect(validateJson('{"a":1}')).toEqual({ ok: true, value: { valid: true, type: 'object' } });
		expect(validateJson('invalid').ok).toBe(false);
	});
});
