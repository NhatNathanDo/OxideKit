import { describe, expect, it } from 'vitest';
import { generateAllHashes } from './engine';

describe('hash-generator engine', () => {
	it('produces RFC-verified MD5, SHA-1, SHA-256, and SHA-512 digests for "hello"', async () => {
		const res = await generateAllHashes('hello');
		expect(res.ok).toBe(true);
		if (res.ok) {
			const byAlgo = Object.fromEntries(res.value.map((i) => [i.algorithm, i]));
			expect(byAlgo['MD5'].digest).toBe('5d41402abc4b2a76b9719d911017c592');
			expect(byAlgo['MD5'].securityStatus).toBe('broken');
			expect(byAlgo['SHA-1'].digest).toBe('aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d');
			expect(byAlgo['SHA-1'].securityStatus).toBe('deprecated');
			expect(byAlgo['SHA-256'].digest).toBe(
				'2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824'
			);
			expect(byAlgo['SHA-512'].digest).toBe(
				'9b71d224bd62f3785d96d46ad3ea3d73319bfbc2890caadae2dff72519673ca72323c3d99ba5c11d7c7acc6e14b8c5da0c4663475c2e5c3adef46f73bcdec043'
			);
		}
	});

	it('supports uppercase output', async () => {
		const res = await generateAllHashes('hello', true);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value[0].digest).toBe('5D41402ABC4B2A76B9719D911017C592');
		}
	});
});
