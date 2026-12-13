import { describe, expect, it } from 'vitest';
import { convertNumberBase } from './engine';

describe('number-base engine', () => {
	it('converts arbitrary-precision BigInt values across Base 2/8/10/16', () => {
		const res = convertNumberBase('FF', 16);
		expect(res).toEqual({
			ok: true,
			value: { binary: '11111111', octal: '377', decimal: '255', hex: 'FF' }
		});
	});

	it('rejects invalid digits for selected base', () => {
		expect(convertNumberBase('102', 2).ok).toBe(false);
	});
});
