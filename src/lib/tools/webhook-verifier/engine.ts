import type { ToolResult } from '../types';

export type WebhookProvider = 'generic' | 'github' | 'stripe' | 'slack';

export interface WebhookVerifyInput {
	provider: WebhookProvider;
	payload: string;
	secret: string;
	signatureHeader: string;
	timestamp?: string;
}

function bytesToHex(bytes: Uint8Array): string {
	return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function bytesToBase64(bytes: Uint8Array): string {
	let bin = '';
	for (const b of bytes) bin += String.fromCharCode(b);
	return btoa(bin);
}

function timingSafeEqualStr(a: string, b: string): boolean {
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) {
		diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
	}
	return diff === 0;
}

async function computeHmacBytes(
	message: string,
	secret: string,
	hash: 'SHA-256' | 'SHA-512' = 'SHA-256'
): Promise<Uint8Array> {
	const enc = new TextEncoder();
	const keyBytes = enc.encode(secret);
	const keyBuf = new ArrayBuffer(keyBytes.byteLength);
	new Uint8Array(keyBuf).set(keyBytes);

	const key = await crypto.subtle.importKey('raw', keyBuf, { name: 'HMAC', hash }, false, ['sign']);
	const msgBytes = enc.encode(message);
	const msgBuf = new ArrayBuffer(msgBytes.byteLength);
	new Uint8Array(msgBuf).set(msgBytes);
	const sig = await crypto.subtle.sign('HMAC', key, msgBuf);
	return new Uint8Array(sig);
}

export async function signWebhookPayload(
	provider: WebhookProvider,
	payload: string,
	secret: string,
	timestamp = String(Math.floor(Date.now() / 1000))
): Promise<ToolResult<{ headerValue: string; hex: string; base64: string }>> {
	if (!secret) return { ok: false, error: 'Enter a webhook signing secret.' };

	let signedBody = payload;
	if (provider === 'stripe') signedBody = `${timestamp}.${payload}`;
	else if (provider === 'slack') signedBody = `v0:${timestamp}:${payload}`;

	const sigBytes = await computeHmacBytes(signedBody, secret, 'SHA-256');
	const hex = bytesToHex(sigBytes);
	const base64 = bytesToBase64(sigBytes);

	let headerValue = hex;
	if (provider === 'github') headerValue = `sha256=${hex}`;
	else if (provider === 'stripe') headerValue = `t=${timestamp},v1=${hex}`;
	else if (provider === 'slack') headerValue = `v0=${hex}`;

	return { ok: true, value: { headerValue, hex, base64 } };
}

export async function verifyWebhookSignature(
	input: WebhookVerifyInput
): Promise<ToolResult<{ valid: boolean; expected: string; detail: string }>> {
	if (!input.secret) return { ok: false, error: 'Enter a webhook signing secret.' };
	if (!input.signatureHeader.trim())
		return { ok: false, error: 'Paste the signature header value.' };

	const header = input.signatureHeader.trim();

	if (input.provider === 'github') {
		const expectedHex = bytesToHex(await computeHmacBytes(input.payload, input.secret, 'SHA-256'));
		const expected = `sha256=${expectedHex}`;
		const provided = header.startsWith('sha256=') ? header : `sha256=${header}`;
		const valid = timingSafeEqualStr(provided.toLowerCase(), expected.toLowerCase());
		return {
			ok: true,
			value: {
				valid,
				expected,
				detail: valid ? 'GitHub X-Hub-Signature-256 matched.' : 'Signature mismatch.'
			}
		};
	}

	if (input.provider === 'stripe') {
		const parts = Object.fromEntries(
			header.split(',').map((p) => {
				const [k, v] = p.split('=');
				return [k?.trim(), v?.trim()];
			})
		);
		const ts = parts.t || input.timestamp || '';
		const v1 = parts.v1 || '';
		if (!ts || !v1) {
			return { ok: false, error: 'Stripe signature must include t=<timestamp>,v1=<hex>.' };
		}
		const expectedHex = bytesToHex(
			await computeHmacBytes(`${ts}.${input.payload}`, input.secret, 'SHA-256')
		);
		const valid = timingSafeEqualStr(v1.toLowerCase(), expectedHex.toLowerCase());
		return {
			ok: true,
			value: {
				valid,
				expected: `t=${ts},v1=${expectedHex}`,
				detail: valid ? 'Stripe v1 signature matched.' : 'Stripe v1 signature mismatch.'
			}
		};
	}

	if (input.provider === 'slack') {
		const ts = input.timestamp?.trim() || '';
		if (!ts) return { ok: false, error: 'Slack verification requires X-Slack-Request-Timestamp.' };
		const expectedHex = bytesToHex(
			await computeHmacBytes(`v0:${ts}:${input.payload}`, input.secret, 'SHA-256')
		);
		const expected = `v0=${expectedHex}`;
		const valid = timingSafeEqualStr(header.toLowerCase(), expected.toLowerCase());
		return {
			ok: true,
			value: {
				valid,
				expected,
				detail: valid ? 'Slack v0 signature matched.' : 'Slack signature mismatch.'
			}
		};
	}

	const sigBytes = await computeHmacBytes(input.payload, input.secret, 'SHA-256');
	const hex = bytesToHex(sigBytes);
	const b64 = bytesToBase64(sigBytes);
	const valid =
		timingSafeEqualStr(header.toLowerCase(), hex.toLowerCase()) || timingSafeEqualStr(header, b64);
	return {
		ok: true,
		value: {
			valid,
			expected: hex,
			detail: valid ? 'HMAC-SHA256 signature matched.' : 'Signature mismatch.'
		}
	};
}
