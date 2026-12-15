import { describe, expect, it } from 'vitest';
import { generateMockDataset } from './engine';

describe('mock-data-generator engine', () => {
	it('generates JSON, CSV, and SQL INSERT mock datasets', () => {
		const fields = [
			{ name: 'id', type: 'uuid' as const },
			{ name: 'email', type: 'email' as const },
			{ name: 'active', type: 'boolean' as const }
		];

		const jsonRes = generateMockDataset(fields, 5, 'json');
		expect(jsonRes.ok).toBe(true);
		if (jsonRes.ok) {
			const parsed = JSON.parse(jsonRes.value) as unknown[];
			expect(parsed).toHaveLength(5);
		}

		const csvRes = generateMockDataset(fields, 3, 'csv');
		expect(csvRes.ok).toBe(true);
		if (csvRes.ok) {
			expect(csvRes.value.split('\n')).toHaveLength(4);
		}

		const sqlRes = generateMockDataset(fields, 2, 'sql', 'users');
		expect(sqlRes.ok).toBe(true);
		if (sqlRes.ok) {
			expect(sqlRes.value).toContain('INSERT INTO users');
		}
	});
});
