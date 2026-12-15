import { describe, expect, it } from 'vitest';
import { signWebhookPayload, verifyWebhookSignature } from './engine';

describe('webhook-verifier engine', () => {
	it('signs and verifies GitHub and Stripe webhook payloads', async () => {
		const payload = '{"event":"payment_intent.succeeded"}';
		const secret = 'whsec_test_secret';

		const ghSig = await signWebhookPayload('github', payload, secret);
		expect(ghSig.ok).toBe(true);
		if (ghSig.ok) {
			const verify = await verifyWebhookSignature({
				provider: 'github',
				payload,
				secret,
				signatureHeader: ghSig.value.headerValue
			});
			expect(verify.ok && verify.value.valid).toBe(true);
		}

		const stripeSig = await signWebhookPayload('stripe', payload, secret, '1700000000');
		expect(stripeSig.ok).toBe(true);
		if (stripeSig.ok) {
			const verify = await verifyWebhookSignature({
				provider: 'stripe',
				payload,
				secret,
				signatureHeader: stripeSig.value.headerValue
			});
			expect(verify.ok && verify.value.valid).toBe(true);
		}
	});
});
