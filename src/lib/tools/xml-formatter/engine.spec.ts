import { describe, expect, it } from 'vitest';
import { formatXml, minifyXml } from './engine';

describe('xml-formatter engine', () => {
	it('formats and minifies valid XML cleanly', () => {
		const res = formatXml('<root><item id="1"><name>DevSpace</name></item></root>', 2);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value).toBe(
				'<root>\n  <item id="1">\n    <name>DevSpace</name>\n  </item>\n</root>'
			);
			expect(minifyXml(res.value)).toEqual({
				ok: true,
				value: '<root><item id="1"><name>DevSpace</name></item></root>'
			});
		}
	});

	it('detects mismatched or unclosed tags', () => {
		expect(formatXml('<a><b></a>').ok).toBe(false);
		expect(formatXml('<a><b></b>').ok).toBe(false);
	});
});
