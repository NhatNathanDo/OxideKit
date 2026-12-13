import { checkInputSize, type ToolResult } from '../types';

const ENCODE_MAP: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
	"'": '&#39;'
};

const NAMED_DECODE_MAP: Record<string, string> = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: '\u00a0',
	copy: '©',
	reg: '®',
	trade: '™',
	euro: '€',
	mdash: '—',
	ndash: '–',
	hellip: '…'
};

export function encodeHtmlEntities(input: string, encodeNonAscii = false): ToolResult<string> {
	if (!input) return { ok: true, value: '' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	let out = '';
	for (const ch of input) {
		if (ENCODE_MAP[ch]) {
			out += ENCODE_MAP[ch];
		} else if (encodeNonAscii) {
			const cp = ch.codePointAt(0)!;
			out += cp > 127 ? `&#x${cp.toString(16)};` : ch;
		} else {
			out += ch;
		}
	}
	return { ok: true, value: out };
}

// Pure lookup + numeric codepoint decoding — zero innerHTML / XSS safe
export function decodeHtmlEntities(input: string): ToolResult<string> {
	if (!input) return { ok: true, value: '' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	const decoded = input.replace(
		/&(?:#x([0-9a-fA-F]+)|#(\d+)|([a-zA-Z]+));/g,
		(full, hex?: string, dec?: string, named?: string) => {
			if (hex) {
				const cp = Number.parseInt(hex, 16);
				return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
			}
			if (dec) {
				const cp = Number.parseInt(dec, 10);
				return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
			}
			if (named && NAMED_DECODE_MAP[named]) {
				return NAMED_DECODE_MAP[named];
			}
			return full;
		}
	);

	return { ok: true, value: decoded };
}
