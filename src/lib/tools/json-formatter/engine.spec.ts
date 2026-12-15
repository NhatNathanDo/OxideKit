import { describe, expect, it } from 'vitest';
import {
	filterJsonTree,
	filterJsonValue,
	formatJson,
	getCursorLineCol,
	minifyJson,
	repairJson,
	tokenizeJson,
	validateJson
} from './engine';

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

	it('tokenizes JSON into keys, strings, numbers, booleans, null, and punctuation', () => {
		const tokens = tokenizeJson(
			'{"name": "Oxide", "count": 42, "ok": true, "err": false, "x": null}'
		);
		expect(tokens.filter((t) => t.type === 'key').map((t) => t.text)).toEqual([
			'"name"',
			'"count"',
			'"ok"',
			'"err"',
			'"x"'
		]);
		expect(tokens.filter((t) => t.type === 'string').map((t) => t.text)).toEqual(['"Oxide"']);
		expect(tokens.filter((t) => t.type === 'number').map((t) => t.text)).toEqual(['42']);
		expect(tokens.filter((t) => t.type === 'boolean').map((t) => t.text)).toEqual([
			'true',
			'false'
		]);
		expect(tokens.filter((t) => t.type === 'null').map((t) => t.text)).toEqual(['null']);
	});

	it('computes 1-based line and column from character offset', () => {
		const text = '{\n  "a": 1,\n  "b": true\n}';
		expect(getCursorLineCol(text, 0)).toEqual({ line: 1, column: 1 });
		expect(getCursorLineCol(text, 2)).toEqual({ line: 2, column: 1 });
		expect(getCursorLineCol(text, 7)).toEqual({ line: 2, column: 6 });
		expect(getCursorLineCol(text, 999)).toEqual({ line: 4, column: 2 });
		expect(getCursorLineCol(text, -5)).toEqual({ line: 1, column: 1 });
	});

	it('filters JSON values recursively by key or primitive value', () => {
		const data = {
			user: { name: 'Maya', role: 'admin', active: true },
			meta: { version: 2, deleted: null },
			tags: ['svelte', 'rust']
		};

		expect(filterJsonValue(data, '')).toEqual(data);
		expect(filterJsonValue(data, 'maya')).toEqual({ user: { name: 'Maya' } });
		expect(filterJsonValue(data, 'true')).toEqual({ user: { active: true } });
		expect(filterJsonValue(data, 'rust')).toEqual({ tags: ['rust'] });
		expect(filterJsonValue(data, 'nonexistent')).toBeUndefined();
	});

	it('filters JsonTreeNode preserving matching branches and counting matches', () => {
		const root = {
			key: '$',
			path: '$',
			type: 'object' as const,
			childCount: 2,
			children: [
				{
					key: 'user',
					path: '$.user',
					type: 'object' as const,
					childCount: 2,
					children: [
						{ key: 'name', path: '$.user.name', type: 'string' as const, value: 'Maya' },
						{ key: 'age', path: '$.user.age', type: 'number' as const, value: 30 }
					]
				},
				{ key: 'active', path: '$.active', type: 'boolean' as const, value: true }
			]
		};

		const filtered = filterJsonTree(root, 'maya');
		expect(filtered.matchCount).toBe(1);
		expect(filtered.node?.children).toHaveLength(1);
		expect(filtered.node?.children?.[0]?.children).toHaveLength(1);
		expect(filtered.node?.children?.[0]?.children?.[0]?.key).toBe('name');
	});

	it('repairs JS objects, single quotes, comments, trailing commas, and missing commas', () => {
		const broken = `{
			// user info
			name: 'Maya',
			/* multi-line
			   comment */
			'active': true,
			tags: ['dev' 'rust',],
			score: .5,
		}`;
		const res = repairJson(broken);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(JSON.parse(res.value)).toEqual({
				name: 'Maya',
				active: true,
				tags: ['dev', 'rust'],
				score: 0.5
			});
		}
	});

	it('repairs JSONP wrappers, Python literals, and unclosed brackets', () => {
		const broken = `cb({"ok": True, "err": False, "none": None, "items": [1, 2`;
		const res = repairJson(broken);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(JSON.parse(res.value)).toEqual({
				ok: true,
				err: false,
				none: null,
				items: [1, 2]
			});
		}
	});
});
