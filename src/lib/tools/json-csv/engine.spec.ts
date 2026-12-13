import { describe, expect, it } from 'vitest';
import { csvToJson, jsonToCsv } from './engine';

describe('json-csv engine', () => {
	it('flattens nested objects and applies RFC 4180 quoting', () => {
		const input = JSON.stringify([
			{ id: 1, user: { name: 'Alice, Jr.' }, note: 'He said "hi"' },
			{ id: 2, user: { name: 'Bob' }, note: 'line1\nline2' }
		]);
		const res = jsonToCsv(input, { delimiter: ',', flatten: true, includeHeader: true });
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value).toBe(
				'id,user.name,note\n1,"Alice, Jr.","He said ""hi"""\n2,Bob,"line1\nline2"'
			);
		}
	});

	it('rejects non-array root JSON clearly', () => {
		const res = jsonToCsv('{"id":1}');
		expect(res.ok).toBe(false);
		if (!res.ok) {
			expect(res.error).toContain('root JSON array');
		}
	});

	it('converts RFC 4180 CSV back to JSON objects', () => {
		const csv = 'id,name,bio\n1,"Alice, Jr.","Says ""ok"""\n2,Bob,Simple';
		const res = csvToJson(csv, { delimiter: ',', hasHeader: true });
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(JSON.parse(res.value)).toEqual([
				{ id: '1', name: 'Alice, Jr.', bio: 'Says "ok"' },
				{ id: '2', name: 'Bob', bio: 'Simple' }
			]);
		}
	});

	it('detects unclosed quotes in CSV', () => {
		const res = csvToJson('a,b\n1,"unclosed');
		expect(res.ok).toBe(false);
	});
});
