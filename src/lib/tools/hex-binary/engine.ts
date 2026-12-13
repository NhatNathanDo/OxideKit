import type { ToolResult } from '../types';

export type ByteInputMode = 'text' | 'hex' | 'binary';

export interface ByteConversionResult {
	text: string;
	hex: string;
	hexSpaced: string;
	binary: string;
	decimal: string;
	hexDump: string;
	byteLength: number;
}

function formatHexDump(bytes: Uint8Array): string {
	const lines: string[] = [];
	for (let offset = 0; offset < bytes.length; offset += 16) {
		const chunk = bytes.subarray(offset, offset + 16);
		const addr = offset.toString(16).padStart(8, '0');
		const hexCols = Array.from(chunk, (b) => b.toString(16).padStart(2, '0'))
			.join(' ')
			.padEnd(47, ' ');
		const ascii = Array.from(chunk, (b) =>
			b >= 32 && b <= 126 ? String.fromCharCode(b) : '.'
		).join('');
		lines.push(`${addr}  ${hexCols}  |${ascii}|`);
	}
	return lines.join('\n');
}

export function convertBytes(input: string, mode: ByteInputMode): ToolResult<ByteConversionResult> {
	if (!input) {
		return {
			ok: true,
			value: {
				text: '',
				hex: '',
				hexSpaced: '',
				binary: '',
				decimal: '',
				hexDump: '',
				byteLength: 0
			}
		};
	}

	let bytes: Uint8Array;
	try {
		if (mode === 'text') {
			bytes = new TextEncoder().encode(input);
		} else if (mode === 'hex') {
			const clean = input.replace(/0x/gi, '').replace(/[\s,:-]+/g, '');
			if (clean.length % 2 !== 0 || !/^[0-9a-f]*$/i.test(clean)) {
				return {
					ok: false,
					error: 'Hex input must contain an even number of 0-9 / A-F characters.'
				};
			}
			bytes = new Uint8Array(clean.length / 2);
			for (let i = 0; i < bytes.length; i++) {
				bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
			}
		} else {
			const clean = input.replace(/[\s,_-]+/g, '');
			if (clean.length % 8 !== 0 || !/^[01]*$/.test(clean)) {
				return { ok: false, error: 'Binary input must be groups of 8 bits (0 and 1 only).' };
			}
			bytes = new Uint8Array(clean.length / 8);
			for (let i = 0; i < bytes.length; i++) {
				bytes[i] = parseInt(clean.slice(i * 8, i * 8 + 8), 2);
			}
		}
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : 'Failed to parse input bytes.'
		};
	}

	const hexArr = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'));
	return {
		ok: true,
		value: {
			text: new TextDecoder('utf-8', { fatal: false }).decode(bytes),
			hex: hexArr.join(''),
			hexSpaced: hexArr.join(' ').toUpperCase(),
			binary: Array.from(bytes, (b) => b.toString(2).padStart(8, '0')).join(' '),
			decimal: Array.from(bytes).join(', '),
			hexDump: formatHexDump(bytes),
			byteLength: bytes.length
		}
	};
}
