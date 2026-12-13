import { describe, expect, it } from 'vitest';
import { convertBytes } from './engine';

describe('hex-binary engine', () => {
	it('converts UTF-8 text to hex, binary, decimal, and hex dump', () => {
		const res = convertBytes('Hi!', 'text');
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.hex).toBe('486921');
			expect(res.value.binary).toBe('01001000 01101001 00100001');
			expect(res.value.decimal).toBe('72, 105, 33');
			expect(res.value.hexDump).toContain('|Hi!|');
		}
	});

	it('decodes hex and binary back to text', () => {
		const fromHex = convertBytes('48 69 21', 'hex');
		expect(fromHex.ok && fromHex.value.text).toBe('Hi!');
		const fromBin = convertBytes('01001000 01101001 00100001', 'binary');
		expect(fromBin.ok && fromBin.value.text).toBe('Hi!');
	});

	it('rejects odd-length hex', () => {
		expect(convertBytes('abc', 'hex').ok).toBe(false);
	});
});
