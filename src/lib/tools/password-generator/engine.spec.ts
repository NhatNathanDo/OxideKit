import { describe, expect, it } from 'vitest';
import { generatePasswords } from './engine';

describe('password-generator engine', () => {
	it('generates CSPRNG passwords with accurate length and entropy', () => {
		const res = generatePasswords({
			length: 24,
			uppercase: true,
			lowercase: true,
			digits: true,
			symbols: true,
			excludeAmbiguous: false,
			count: 5
		});
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.passwords).toHaveLength(5);
			expect(res.value.passwords[0]).toHaveLength(24);
			expect(res.value.entropyBits).toBeGreaterThan(140);
		}
	});

	it('rejects empty character sets', () => {
		const res = generatePasswords({
			length: 16,
			uppercase: false,
			lowercase: false,
			digits: false,
			symbols: false,
			excludeAmbiguous: false,
			count: 1
		});
		expect(res.ok).toBe(false);
	});
});
