import { describe, expect, it } from 'vitest';
import { parseCronExpression } from './engine';

describe('cron-parser engine', () => {
	it('parses valid 5-field cron expressions and calculates next 5 runs', () => {
		const res = parseCronExpression('*/15 * * * *', new Date('2026-01-01T00:00:00Z'));
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.nextRuns).toHaveLength(5);
			expect(res.value.nextRuns[0]).toBe('2026-01-01T00:15:00.000Z');
		}
	});

	it('rejects out-of-range fields', () => {
		expect(parseCronExpression('65 * * * *').ok).toBe(false);
	});
});
