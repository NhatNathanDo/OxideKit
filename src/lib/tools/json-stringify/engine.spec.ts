import { describe, expect, it } from 'vitest';
import { parseUnescape, stringifyEscape } from './engine';

describe('json-stringify engine', () => {
	it('stringifies and escapes JSON text with quotes', () => {
		const res = stringifyEscape('{"hello":"world"}\nline2', true);
		expect(res).toEqual({ ok: true, value: '"{\\"hello\\":\\"world\\"}\\nline2"' });
	});

	it('escapes without outer quotes when wrapQuotes is false', () => {
		const res = stringifyEscape('a"b\nc', false);
		expect(res).toEqual({ ok: true, value: 'a\\"b\\nc' });
	});

	it('parses both quoted and unquoted escaped strings cleanly', () => {
		expect(parseUnescape('"{\\"a\\":1}\\nok"')).toEqual({ ok: true, value: '{"a":1}\nok' });
		expect(parseUnescape('hello\\n\\"world\\"')).toEqual({ ok: true, value: 'hello\n"world"' });
	});

	it('fails gracefully on invalid escape sequences', () => {
		const res = parseUnescape('"bad \\u123 escape"');
		expect(res.ok).toBe(false);
	});

	it('deep-unstringifies nested JSON string fields and unescapes slashes', () => {
		const nested = JSON.stringify({
			content: '{"url":"https:\\/\\/example.com\\/api","ok":true,"count":2}'
		});
		const res = parseUnescape(nested, { deepUnstringify: true, prettyJson: false });
		expect(res).toEqual({
			ok: true,
			value: '{"content":{"url":"https://example.com/api","ok":true,"count":2}}'
		});
	});

	it('unescapes unquoted escaped JSON object with backslashes and slashes', () => {
		const rawEscaped = '{\\"url\\":\\"https:\\/\\/example.com\\",\\"active\\":true}';
		const res = parseUnescape(rawEscaped, { deepUnstringify: true, prettyJson: false });
		expect(res).toEqual({
			ok: true,
			value: '{"url":"https://example.com","active":true}'
		});
	});
});
