import { describe, expect, it } from 'vitest';
import { decodeJwt, encodeJwtHmac, verifyJwtHmac } from './engine';

function makeToken(header: object, payload: object, sig = 'dummy_sig'): string {
	const b64u = (obj: object) =>
		Buffer.from(JSON.stringify(obj), 'utf8')
			.toString('base64')
			.replaceAll('+', '-')
			.replaceAll('/', '_')
			.replace(/=+$/, '');
	return `${b64u(header)}.${b64u(payload)}.${sig}`;
}

describe('jwt-decoder engine', () => {
	it('decodes header, payload, UTF-8 claims, and explicitly marks signatureVerified=false', () => {
		const token = makeToken(
			{ alg: 'HS256', typ: 'JWT' },
			{ sub: 'usr_123', name: 'Nguyễn Văn A 🚀', iat: 1700000000, exp: 1800000000 }
		);
		const res = decodeJwt(`Bearer ${token}`, 1750000000 * 1000);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.header.alg).toBe('HS256');
			expect(res.value.payload.name).toBe('Nguyễn Văn A 🚀');
			expect(res.value.signatureVerified).toBe(false);
			expect(res.value.claims.exp?.status).toBe('active');
			expect(res.value.claims.iat?.isoUtc).toBe('2023-11-14T22:13:20.000Z');
		}
	});

	it('encodes, signs, and verifies HS256 JWTs locally via Web Crypto API', async () => {
		const encoded = await encodeJwtHmac(
			'{"typ":"JWT"}',
			'{"sub":"dev_1","role":"admin"}',
			'my-test-secret',
			'HS256'
		);
		expect(encoded.ok).toBe(true);
		if (encoded.ok) {
			const verified = await verifyJwtHmac(encoded.value, 'my-test-secret');
			expect(verified).toEqual({ status: 'verified', alg: 'HS256' });

			const wrong = await verifyJwtHmac(encoded.value, 'wrong-secret');
			expect(wrong).toEqual({ status: 'invalid', alg: 'HS256' });
		}
	});

	it('flags expired tokens and detects 5-part JWE tokens', () => {
		const token = makeToken({ alg: 'RS256' }, { exp: 1600000000 });
		const res = decodeJwt(token, 1700000000 * 1000);
		expect(res.ok).toBe(true);
		if (res.ok) expect(res.value.claims.exp?.status).toBe('expired');

		const jwe = decodeJwt('a.b.c.d.e');
		expect(jwe.ok).toBe(false);
		if (!jwe.ok) expect(jwe.error).toContain('JWE');
	});
});
