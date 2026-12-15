import type { ToolResult } from '../types';

export type KeypairAlg = 'RS256' | 'RS512' | 'ES256' | 'ES384' | 'Ed25519';

export interface GeneratedKeypair {
	algorithm: KeypairAlg;
	kid: string;
	publicPem: string;
	privatePem: string;
	publicJwk: string;
	privateJwk: string;
	jwks: string;
}

function bufferToPem(buf: ArrayBuffer, label: 'PUBLIC KEY' | 'PRIVATE KEY'): string {
	const bytes = new Uint8Array(buf);
	let bin = '';
	for (const b of bytes) bin += String.fromCharCode(b);
	const b64 = btoa(bin).replace(/(.{64})/g, '$1\n');
	return `-----BEGIN ${label}-----\n${b64}\n-----END ${label}-----`;
}

export async function generateKeypair(alg: KeypairAlg): Promise<ToolResult<GeneratedKeypair>> {
	if (!globalThis.crypto?.subtle) {
		return { ok: false, error: 'Web Crypto API requires HTTPS or localhost.' };
	}

	let genParams: RsaHashedKeyGenParams | EcKeyGenParams | AlgorithmIdentifier;
	if (alg === 'RS256') {
		genParams = {
			name: 'RSASSA-PKCS1-v1_5',
			modulusLength: 2048,
			publicExponent: new Uint8Array([1, 0, 1]),
			hash: 'SHA-256'
		};
	} else if (alg === 'RS512') {
		genParams = {
			name: 'RSASSA-PKCS1-v1_5',
			modulusLength: 4096,
			publicExponent: new Uint8Array([1, 0, 1]),
			hash: 'SHA-512'
		};
	} else if (alg === 'ES256') {
		genParams = { name: 'ECDSA', namedCurve: 'P-256' };
	} else if (alg === 'ES384') {
		genParams = { name: 'ECDSA', namedCurve: 'P-384' };
	} else {
		genParams = { name: 'Ed25519' };
	}

	try {
		const kp = (await crypto.subtle.generateKey(genParams, true, [
			'sign',
			'verify'
		])) as CryptoKeyPair;

		const [spki, pkcs8, pubJwkObj, privJwkObj] = await Promise.all([
			crypto.subtle.exportKey('spki', kp.publicKey),
			crypto.subtle.exportKey('pkcs8', kp.privateKey),
			crypto.subtle.exportKey('jwk', kp.publicKey),
			crypto.subtle.exportKey('jwk', kp.privateKey)
		]);

		const kidBytes = new Uint8Array(6);
		crypto.getRandomValues(kidBytes);
		const kid = Array.from(kidBytes, (b) => b.toString(16).padStart(2, '0')).join('');

		const jwtAlg = alg === 'Ed25519' ? 'EdDSA' : alg;
		const pubWithMeta = { ...pubJwkObj, kid, alg: jwtAlg, use: 'sig' };
		const privWithMeta = { ...privJwkObj, kid, alg: jwtAlg, use: 'sig' };

		return {
			ok: true,
			value: {
				algorithm: alg,
				kid,
				publicPem: bufferToPem(spki, 'PUBLIC KEY'),
				privatePem: bufferToPem(pkcs8, 'PRIVATE KEY'),
				publicJwk: JSON.stringify(pubWithMeta, null, 2),
				privateJwk: JSON.stringify(privWithMeta, null, 2),
				jwks: JSON.stringify({ keys: [pubWithMeta] }, null, 2)
			}
		};
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : `Failed to generate ${alg} keypair.`
		};
	}
}
