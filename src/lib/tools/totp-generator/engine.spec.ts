import { describe, expect, it } from 'vitest';
import { decodeBase32, generateTotpCode, parseOtpAuthUri } from './engine';

describe('totp-generator engine', () => {
	it('matches RFC 6238 test vector for SHA-1 at t=59s', async () => {
		// RFC 6238 ASCII secret "12345678901234567890" -> Base32: GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ
		const res = await generateTotpCode(
			{ secret: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', digits: 8, period: 30, algorithm: 'SHA-1' },
			59_000
		);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.code).toBe('94287082');
			expect(res.value.remainingSeconds).toBe(1);
		}
	});

	it('parses otpauth://totp URIs accurately', () => {
		const res = parseOtpAuthUri(
			'otpauth://totp/OxideKit:dev@oxidekit.dev?secret=JBSWY3DPEHPK3PXP&issuer=OxideKit&algorithm=SHA256&digits=6&period=30'
		);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.issuer).toBe('OxideKit');
			expect(res.value.algorithm).toBe('SHA-256');
			expect(res.value.secret).toBe('JBSWY3DPEHPK3PXP');
		}
	});

	it('rejects invalid Base32 characters', () => {
		expect(decodeBase32('INVALID!1').ok).toBe(false);
	});
});
