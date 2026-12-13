import { describe, expect, it } from 'vitest';
import { derivePkceChallenge, generatePkcePair } from './engine';

describe('pkce-generator engine', () => {
	it('generates RFC 7636 compliant PKCE verifier and S256 challenge', async () => {
		const pair = await generatePkcePair(64);
		expect(pair.verifier).toHaveLength(64);
		expect(pair.challengeS256).toMatch(/^[A-Za-z0-9_-]{43}$/);
		expect(pair.challengePlain).toBe(pair.verifier);
	});

	it('matches RFC 7636 Appendix B test vector', async () => {
		const res = await derivePkceChallenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk');
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.challengeS256).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
		}
	});

	it('rejects verifiers shorter than 43 chars', async () => {
		const res = await derivePkceChallenge('too-short');
		expect(res.ok).toBe(false);
	});
});
