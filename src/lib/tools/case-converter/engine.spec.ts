import { describe, expect, it } from 'vitest';
import { convertAllCases } from './engine';

describe('case-converter engine', () => {
	it('converts identifiers across all standard naming conventions', () => {
		const res = convertAllCases('parseHTMLResponse_v2');
		expect(res.camelCase).toBe('parseHtmlResponseV2');
		expect(res.PascalCase).toBe('ParseHtmlResponseV2');
		expect(res.snake_case).toBe('parse_html_response_v2');
		expect(res['kebab-case']).toBe('parse-html-response-v2');
		expect(res.CONSTANT_CASE).toBe('PARSE_HTML_RESPONSE_V2');
	});
});
