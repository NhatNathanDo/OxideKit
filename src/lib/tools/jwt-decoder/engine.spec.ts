import { describe, expect, it } from 'vitest';
import {
	decodeJwt,
	encodeJwtHmac,
	formatEpochTooltip,
	generateExampleJwt,
	getJwtClaimsBreakdown,
	getJwtFieldTooltip,
	getJwtHeaderClaimsBreakdown,
	verifyJwtHmac,
	verifyJwtSignature
} from './engine';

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

	it('builds a Claims Breakdown with registered descriptions and time statuses', () => {
		const items = getJwtClaimsBreakdown(
			{
				iss: 'https://auth.example.com',
				sub: 'usr_42',
				exp: 1800000000,
				custom_role: 'editor'
			},
			1750000000 * 1000
		);
		expect(items.find((c) => c.key === 'iss')).toMatchObject({
			label: 'Issuer',
			isRegistered: true
		});
		expect(items.find((c) => c.key === 'exp')?.timeInfo?.status).toBe('active');
		expect(items.find((c) => c.key === 'custom_role')).toMatchObject({
			label: 'custom_role',
			isRegistered: false
		});
	});

	it('verifies RS256 JWT signatures with JWK and PEM public keys via Web Crypto API', async () => {
		const kp = await globalThis.crypto.subtle.generateKey(
			{
				name: 'RSASSA-PKCS1-v1_5',
				modulusLength: 2048,
				publicExponent: new Uint8Array([1, 0, 1]),
				hash: 'SHA-256'
			},
			true,
			['sign', 'verify']
		);

		const b64u = (buf: Uint8Array) =>
			Buffer.from(buf)
				.toString('base64')
				.replaceAll('+', '-')
				.replaceAll('/', '_')
				.replace(/=+$/, '');
		const h = b64u(Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
		const p = b64u(Buffer.from(JSON.stringify({ sub: '123' })));
		const sigBuf = await globalThis.crypto.subtle.sign(
			'RSASSA-PKCS1-v1_5',
			kp.privateKey,
			new TextEncoder().encode(`${h}.${p}`)
		);
		const jwt = `${h}.${p}.${b64u(new Uint8Array(sigBuf))}`;

		const jwk = await globalThis.crypto.subtle.exportKey('jwk', kp.publicKey);
		const jwkRes = await verifyJwtSignature(jwt, { format: 'jwk', key: JSON.stringify(jwk) });
		expect(jwkRes.status).toBe('verified');

		const spki = await globalThis.crypto.subtle.exportKey('spki', kp.publicKey);
		const pemBody = Buffer.from(spki)
			.toString('base64')
			.replace(/(.{64})/g, '$1\n');
		const pem = `-----BEGIN PUBLIC KEY-----\n${pemBody}\n-----END PUBLIC KEY-----`;
		const pemRes = await verifyJwtSignature(jwt, { format: 'pem', key: pem });
		expect(pemRes.status).toBe('verified');

		const badRes = await verifyJwtSignature(`${h}.${p}.invalid_sig`, {
			format: 'jwk',
			key: JSON.stringify(jwk)
		});
		expect(badRes.status).toBe('invalid');
	});

	it('verifies JWKS and reports clear mismatch message when kid/alg do not match', async () => {
		const example = await generateExampleJwt('RS256', 'jwks');
		expect(example.ok).toBe(true);
		if (example.ok) {
			const okRes = await verifyJwtSignature(example.value.token, {
				format: 'jwks',
				key: example.value.publicKey ?? ''
			});
			expect(okRes.status).toBe('verified');

			const mismatchJwks = JSON.stringify({
				keys: [{ kty: 'RSA', kid: 'other', n: 'abc', e: 'AQAB' }]
			});
			const mismatchRes = await verifyJwtSignature(example.value.token, {
				format: 'jwks',
				key: mismatchJwks
			});
			expect(mismatchRes.status).toBe('error');
			expect(mismatchRes.message).toContain('No key in the JWKS matches');
		}
	});

	it('builds Header Claims Breakdown with registered descriptions', () => {
		const items = getJwtHeaderClaimsBreakdown({
			alg: 'RS256',
			typ: 'JWT',
			kid: 'key-1',
			custom: 1
		});
		expect(items.find((c) => c.key === 'alg')).toMatchObject({
			label: 'Algorithm',
			isRegistered: true
		});
		expect(items.find((c) => c.key === 'kid')).toMatchObject({
			label: 'Key ID',
			isRegistered: true
		});
		expect(items.find((c) => c.key === 'custom')).toMatchObject({
			label: 'custom',
			isRegistered: false
		});
	});

	it('returns hover tooltips for JWT fields and converts epoch seconds to local date string', () => {
		expect(getJwtFieldTooltip('sub')).toContain('Subject');
		expect(getJwtFieldTooltip('alg')).toContain('Algorithm');
		expect(getJwtFieldTooltip('unknown_custom_field')).toBeUndefined();

		const formatted = formatEpochTooltip(1797299503);
		expect(formatted).toContain('2026');
		expect(formatEpochTooltip(NaN)).toBeUndefined();
	});
});
