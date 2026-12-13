import { describe, expect, it } from 'vitest';
import { decodeX509Pem } from './engine';

function tlv(tag: number, content: Uint8Array): Uint8Array {
	const len = content.length;
	const header =
		len < 128
			? [tag, len]
			: len < 256
				? [tag, 0x81, len]
				: [tag, 0x82, (len >> 8) & 0xff, len & 0xff];
	const out = new Uint8Array(header.length + len);
	out.set(header, 0);
	out.set(content, header.length);
	return out;
}

function concat(...parts: Uint8Array[]): Uint8Array {
	const total = parts.reduce((sum, p) => sum + p.length, 0);
	const out = new Uint8Array(total);
	let offset = 0;
	for (const p of parts) {
		out.set(p, offset);
		offset += p.length;
	}
	return out;
}

function buildTestPem(): string {
	const enc = new TextEncoder();
	const version = tlv(0xa0, tlv(0x02, new Uint8Array([0x02]))); // v3
	const serial = tlv(0x02, new Uint8Array([0x01, 0xab, 0xcd]));
	const sha256RsaOid = new Uint8Array([0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x0b]);
	const sigAlg = tlv(0x30, concat(tlv(0x06, sha256RsaOid), tlv(0x05, new Uint8Array())));
	const cnOid = new Uint8Array([0x55, 0x04, 0x03]);
	const dn = (cn: string) =>
		tlv(0x30, tlv(0x31, tlv(0x30, concat(tlv(0x06, cnOid), tlv(0x0c, enc.encode(cn))))));
	const validity = tlv(
		0x30,
		concat(tlv(0x17, enc.encode('260101000000Z')), tlv(0x17, enc.encode('300101000000Z')))
	);
	const rsaOid = new Uint8Array([0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01]);
	const spki = tlv(
		0x30,
		concat(
			tlv(0x30, concat(tlv(0x06, rsaOid), tlv(0x05, new Uint8Array()))),
			tlv(0x03, new Uint8Array([0x00, 0x01, 0x02]))
		)
	);
	const tbs = tlv(
		0x30,
		concat(version, serial, sigAlg, dn('OxideKit Root CA'), validity, dn('oxidekit.dev'), spki)
	);
	const cert = tlv(0x30, concat(tbs, sigAlg, tlv(0x03, new Uint8Array([0x00, 0xaa]))));
	const b64 = btoa(String.fromCharCode(...cert));
	return `-----BEGIN CERTIFICATE-----\n${b64}\n-----END CERTIFICATE-----`;
}

describe('x509-decoder engine', () => {
	it('decodes X.509 PEM metadata and SHA-256 fingerprint', async () => {
		const res = await decodeX509Pem(buildTestPem());
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.version).toBe(3);
			expect(res.value.serialNumber).toBe('01:AB:CD');
			expect(res.value.signatureAlgorithm).toBe('SHA256withRSA');
			expect(res.value.issuer).toBe('CN=OxideKit Root CA');
			expect(res.value.subject).toBe('CN=oxidekit.dev');
			expect(res.value.publicKeyAlgorithm).toBe('RSA');
			expect(res.value.sha256Fingerprint.split(':')).toHaveLength(32);
		}
	});

	it('rejects invalid PEM input', async () => {
		const res = await decodeX509Pem('not-a-cert');
		expect(res.ok).toBe(false);
	});
});
