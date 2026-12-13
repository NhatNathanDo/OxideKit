import { describe, expect, it } from 'vitest';
import { CURATED_TIMEZONES, formatWorldClock } from './engine';

describe('world-clock engine', () => {
	it('formats a fixed UTC epoch accurately across curated timezones', () => {
		const epoch = Date.UTC(2026, 11, 13, 7, 0, 0); // 2026-12-13 07:00:00 UTC -> 14:00:00 in VN
		const rows = formatWorldClock(epoch);
		expect(rows).toHaveLength(CURATED_TIMEZONES.length);
		const utc = rows.find((r) => r.id === 'UTC');
		const vn = rows.find((r) => r.id === 'Asia/Ho_Chi_Minh');
		expect(utc?.formatted).toBe('2026-12-13 07:00:00');
		expect(vn?.formatted).toBe('2026-12-13 14:00:00');
	});
});
