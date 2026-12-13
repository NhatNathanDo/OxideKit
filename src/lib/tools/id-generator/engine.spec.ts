import { describe, expect, it } from 'vitest';
import {
	decodeIdTimestamp,
	generateBulkIds,
	generateNanoId,
	generateUlid,
	generateUuidV7
} from './engine';

describe('id-generator engine', () => {
	it('generates valid ULIDs and decodes their embedded timestamp', () => {
		const ts = 1765600000000;
		const id = generateUlid(ts);
		expect(id).toMatch(/^[0-9A-HJKMNP-TV-Z]{26}$/);
		const decoded = decodeIdTimestamp(id);
		expect(decoded).toEqual({
			ok: true,
			value: { kind: 'ulid', ms: ts, iso: new Date(ts).toISOString() }
		});
	});

	it('generates valid RFC 9562 UUID v7 and decodes timestamp', () => {
		const ts = 1765600000000;
		const id = generateUuidV7(ts);
		expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
		const decoded = decodeIdTimestamp(id);
		expect(decoded.ok).toBe(true);
		if (decoded.ok) {
			expect(decoded.value.ms).toBe(ts);
		}
	});

	it('generates NanoIDs with custom length and bulk counts', () => {
		const nano = generateNanoId(12, 'abcdef0123456789');
		expect(nano).toMatch(/^[a-f0-9]{12}$/);
		expect(generateBulkIds('ulid', 5)).toHaveLength(5);
	});
});
