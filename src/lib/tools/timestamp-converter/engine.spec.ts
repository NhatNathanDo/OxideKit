import { describe, expect, it } from 'vitest';
import { dateStringToEpoch, epochToDate } from './engine';

describe('timestamp-converter engine', () => {
	it('auto-detects seconds vs milliseconds vs microseconds', () => {
		const sec = epochToDate('1700000000', 'auto', 1700003600 * 1000);
		expect(sec.ok).toBe(true);
		if (sec.ok) {
			expect(sec.value.detectedUnit).toBe('seconds');
			expect(sec.value.isoUtc).toBe('2023-11-14T22:13:20.000Z');
			expect(sec.value.relative).toBe('1 hour ago');
		}

		const ms = epochToDate('1700000000000', 'auto');
		expect(ms.ok).toBe(true);
		if (ms.ok) {
			expect(ms.value.detectedUnit).toBe('milliseconds');
			expect(ms.value.epochSeconds).toBe(1700000000);
		}

		const us = epochToDate('1700000000000000', 'auto');
		expect(us.ok).toBe(true);
		if (us.ok) {
			expect(us.value.detectedUnit).toBe('microseconds');
			expect(us.value.epochSeconds).toBe(1700000000);
		}
	});

	it('converts ISO-8601 date strings back to Unix epoch', () => {
		const res = dateStringToEpoch('2023-11-14T22:13:20Z');
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.epochSeconds).toBe(1700000000);
			expect(res.value.epochMilliseconds).toBe(1700000000000);
		}
	});

	it('rejects non-numeric timestamps and invalid dates', () => {
		expect(epochToDate('not-a-number').ok).toBe(false);
		expect(dateStringToEpoch('invalid-date-xyz').ok).toBe(false);
	});
});
