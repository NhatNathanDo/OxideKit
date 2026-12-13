export interface CharInfo {
	char: string;
	codePoint: string;
	decimal: number;
	utf8Hex: string;
	jsEscape: string;
	htmlHex: string;
}

const encoder = new TextEncoder();

export function inspectUnicode(input: string, maxChars = 200): CharInfo[] {
	if (!input) return [];
	const chars = Array.from(input).slice(0, maxChars);
	return chars.map((ch) => {
		const cp = ch.codePointAt(0)!;
		const hex = cp.toString(16).toUpperCase().padStart(4, '0');
		const utf8Bytes = encoder.encode(ch);
		const utf8Hex = Array.from(utf8Bytes, (b) =>
			b.toString(16).toUpperCase().padStart(2, '0')
		).join(' ');
		const jsEscape = cp <= 0xffff ? `\\u${hex}` : `\\u{${cp.toString(16).toUpperCase()}}`;
		return {
			char: ch,
			codePoint: `U+${hex}`,
			decimal: cp,
			utf8Hex,
			jsEscape,
			htmlHex: `&#x${cp.toString(16).toUpperCase()};`
		};
	});
}
