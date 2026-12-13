import type { ToolResult } from '../types';

export interface X509CertInfo {
	version: number;
	serialNumber: string;
	signatureAlgorithm: string;
	issuer: string;
	subject: string;
	notBefore: string;
	notAfter: string;
	isExpired: boolean;
	daysRemaining: number;
	publicKeyAlgorithm: string;
	subjectAltNames: string[];
	sha256Fingerprint: string;
}

interface Asn1Node {
	tag: number;
	start: number;
	headerLen: number;
	length: number;
	valueStart: number;
	valueEnd: number;
	children: Asn1Node[];
}

const OID_NAMES: Record<string, string> = {
	'2.5.4.3': 'CN',
	'2.5.4.6': 'C',
	'2.5.4.7': 'L',
	'2.5.4.8': 'ST',
	'2.5.4.10': 'O',
	'2.5.4.11': 'OU',
	'1.2.840.113549.1.9.1': 'emailAddress',
	'1.2.840.113549.1.1.1': 'RSA',
	'1.2.840.113549.1.1.5': 'SHA1withRSA',
	'1.2.840.113549.1.1.11': 'SHA256withRSA',
	'1.2.840.113549.1.1.12': 'SHA384withRSA',
	'1.2.840.113549.1.1.13': 'SHA512withRSA',
	'1.2.840.10045.2.1': 'EC',
	'1.2.840.10045.3.1.7': 'P-256',
	'1.3.132.0.34': 'P-384',
	'1.2.840.10045.4.3.2': 'ECDSA-SHA256',
	'1.2.840.10045.4.3.3': 'ECDSA-SHA384',
	'1.2.840.10045.4.3.4': 'ECDSA-SHA512',
	'1.3.101.112': 'Ed25519'
};

function parseAsn1(bytes: Uint8Array, offset = 0, limit = bytes.length): Asn1Node {
	if (offset >= limit) throw new Error('Unexpected end of ASN.1 structure.');
	const tag = bytes[offset];
	let pos = offset + 1;
	if (pos >= limit) throw new Error('Truncated ASN.1 length.');

	let length = bytes[pos++];
	if (length & 0x80) {
		const numBytes = length & 0x7f;
		if (numBytes === 0 || numBytes > 4 || pos + numBytes > limit) {
			throw new Error('Invalid ASN.1 length encoding.');
		}
		length = 0;
		for (let i = 0; i < numBytes; i++) {
			length = (length << 8) | bytes[pos++];
		}
	}

	const valueStart = pos;
	const valueEnd = valueStart + length;
	if (valueEnd > limit) throw new Error('ASN.1 element exceeds buffer bounds.');

	const isConstructed = (tag & 0x20) !== 0;
	const children: Asn1Node[] = [];
	if (isConstructed) {
		let childPos = valueStart;
		while (childPos < valueEnd) {
			const child = parseAsn1(bytes, childPos, valueEnd);
			children.push(child);
			childPos = child.valueEnd;
		}
	}

	return {
		tag,
		start: offset,
		headerLen: valueStart - offset,
		length,
		valueStart,
		valueEnd,
		children
	};
}

function decodeOid(bytes: Uint8Array, node: Asn1Node): string {
	const slice = bytes.subarray(node.valueStart, node.valueEnd);
	if (slice.length === 0) return '';
	const parts: number[] = [Math.floor(slice[0] / 40), slice[0] % 40];
	let value = 0;
	for (let i = 1; i < slice.length; i++) {
		value = (value << 7) | (slice[i] & 0x7f);
		if ((slice[i] & 0x80) === 0) {
			parts.push(value);
			value = 0;
		}
	}
	return parts.join('.');
}

function decodeText(bytes: Uint8Array, node: Asn1Node): string {
	return new TextDecoder('utf-8', { fatal: false }).decode(
		bytes.subarray(node.valueStart, node.valueEnd)
	);
}

function bytesToHex(bytes: Uint8Array, sep = ':'): string {
	return Array.from(bytes, (b) => b.toString(16).padStart(2, '0').toUpperCase()).join(sep);
}

function decodeDn(bytes: Uint8Array, node: Asn1Node): string {
	const rdns: string[] = [];
	for (const setNode of node.children) {
		for (const seq of setNode.children) {
			if (seq.children.length >= 2) {
				const oid = decodeOid(bytes, seq.children[0]);
				const key = OID_NAMES[oid] ?? oid;
				const val = decodeText(bytes, seq.children[1]);
				rdns.push(`${key}=${val}`);
			}
		}
	}
	return rdns.join(', ') || '(empty)';
}

function decodeTime(bytes: Uint8Array, node: Asn1Node): Date {
	const raw = decodeText(bytes, node);
	if (node.tag === 0x17) {
		// UTCTime: YYMMDDHHMMSSZ
		const yy = Number(raw.slice(0, 2));
		const year = yy >= 50 ? 1900 + yy : 2000 + yy;
		const iso = `${year}-${raw.slice(2, 4)}-${raw.slice(4, 6)}T${raw.slice(6, 8)}:${raw.slice(8, 10)}:${raw.slice(10, 12)}Z`;
		return new Date(iso);
	}
	// GeneralizedTime: YYYYMMDDHHMMSSZ
	const iso = `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}T${raw.slice(8, 10)}:${raw.slice(10, 12)}:${raw.slice(12, 14)}Z`;
	return new Date(iso);
}

function extractSans(bytes: Uint8Array, tbs: Asn1Node): string[] {
	const sans: string[] = [];
	const extWrapper = tbs.children.find((c) => c.tag === 0xa3);
	if (!extWrapper || extWrapper.children.length === 0) return sans;
	const extSeq = extWrapper.children[0];
	for (const ext of extSeq.children) {
		if (ext.children.length < 2) continue;
		const oid = decodeOid(bytes, ext.children[0]);
		if (oid !== '2.5.29.17') continue;
		const oct = ext.children[ext.children.length - 1];
		try {
			const sanSeq = parseAsn1(bytes, oct.valueStart, oct.valueEnd);
			for (const entry of sanSeq.children) {
				if (entry.tag === 0x82) {
					sans.push(`DNS:${decodeText(bytes, entry)}`);
				} else if (entry.tag === 0x87 && entry.length === 4) {
					const ip = Array.from(bytes.subarray(entry.valueStart, entry.valueEnd)).join('.');
					sans.push(`IP:${ip}`);
				} else if (entry.tag === 0x81) {
					sans.push(`email:${decodeText(bytes, entry)}`);
				} else if (entry.tag === 0x86) {
					sans.push(`URI:${decodeText(bytes, entry)}`);
				}
			}
		} catch {
			// ignore malformed SAN extension
		}
	}
	return sans;
}

function pemToBytes(pem: string): Uint8Array {
	const match = pem.match(/-----BEGIN CERTIFICATE-----([\s\S]+?)-----END CERTIFICATE-----/);
	const b64 = (match ? match[1] : pem).replace(/\s+/g, '');
	if (!b64 || !/^[A-Za-z0-9+/=]+$/.test(b64)) {
		throw new Error('Input does not contain a valid Base64/PEM certificate.');
	}
	const binary = atob(b64);
	const out = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
	return out;
}

export async function decodeX509Pem(pem: string): Promise<ToolResult<X509CertInfo>> {
	const trimmed = pem.trim();
	if (!trimmed) return { ok: false, error: 'Paste a PEM certificate to decode.' };

	try {
		const bytes = pemToBytes(trimmed);
		const root = parseAsn1(bytes, 0, bytes.length);
		if (root.tag !== 0x30 || root.children.length < 2) {
			return { ok: false, error: 'Not a valid X.509 Certificate SEQUENCE.' };
		}

		const tbs = root.children[0];
		let idx = 0;
		let version = 1;
		if (tbs.children[0]?.tag === 0xa0) {
			const vNode = tbs.children[0].children[0];
			version = (bytes[vNode.valueStart] ?? 0) + 1;
			idx = 1;
		}

		const serialNode = tbs.children[idx++];
		const sigAlgNode = tbs.children[idx++];
		const issuerNode = tbs.children[idx++];
		const validityNode = tbs.children[idx++];
		const subjectNode = tbs.children[idx++];
		const spkiNode = tbs.children[idx++];

		if (!serialNode || !sigAlgNode || !issuerNode || !validityNode || !subjectNode || !spkiNode) {
			return { ok: false, error: 'Incomplete X.509 TBSCertificate structure.' };
		}

		const sigOid = sigAlgNode.children[0] ? decodeOid(bytes, sigAlgNode.children[0]) : '';
		const pkAlgSeq = spkiNode.children[0];
		const pkOid = pkAlgSeq?.children[0] ? decodeOid(bytes, pkAlgSeq.children[0]) : '';
		const pkParamOid =
			pkAlgSeq?.children[1]?.tag === 0x06 ? decodeOid(bytes, pkAlgSeq.children[1]) : '';

		const notBeforeDate = decodeTime(bytes, validityNode.children[0]);
		const notAfterDate = decodeTime(bytes, validityNode.children[1]);
		const nowMs = Date.now();
		const daysRemaining = Math.ceil((notAfterDate.getTime() - nowMs) / 86_400_000);

		const digestBuf = await crypto.subtle.digest('SHA-256', bytes as BufferSource);
		const sha256Fingerprint = bytesToHex(new Uint8Array(digestBuf), ':');

		return {
			ok: true,
			value: {
				version,
				serialNumber: bytesToHex(bytes.subarray(serialNode.valueStart, serialNode.valueEnd), ':'),
				signatureAlgorithm: OID_NAMES[sigOid] ?? sigOid,
				issuer: decodeDn(bytes, issuerNode),
				subject: decodeDn(bytes, subjectNode),
				notBefore: notBeforeDate.toISOString(),
				notAfter: notAfterDate.toISOString(),
				isExpired: nowMs > notAfterDate.getTime(),
				daysRemaining,
				publicKeyAlgorithm: pkParamOid
					? `${OID_NAMES[pkOid] ?? pkOid} (${OID_NAMES[pkParamOid] ?? pkParamOid})`
					: (OID_NAMES[pkOid] ?? pkOid),
				subjectAltNames: extractSans(bytes, tbs),
				sha256Fingerprint
			}
		};
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : 'Failed to parse X.509 certificate.'
		};
	}
}
