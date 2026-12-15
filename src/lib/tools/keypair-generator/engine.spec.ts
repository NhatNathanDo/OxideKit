import { describe, expect, it } from 'vitest';
import { generateKeypair } from './engine';

describe('keypair-generator engine', () => {
	it('generates ES256 keypair in PEM, JWK, and JWKS formats', async () => {
		const res = await generateKeypair('ES256');
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.publicPem).toContain('-----BEGIN PUBLIC KEY-----');
			expect(res.value.privatePem).toContain('-----BEGIN PRIVATE KEY-----');
			const jwks = JSON.parse(res.value.jwks) as { keys: Array<{ kty: string; kid: string }> };
			expect(jwks.keys).toHaveLength(1);
			expect(jwks.keys[0]?.kty).toBe('EC');
			expect(jwks.keys[0]?.kid).toBe(res.value.kid);
		}
	});
});
