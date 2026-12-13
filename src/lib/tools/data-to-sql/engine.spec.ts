import { describe, expect, it } from 'vitest';
import { convertDataToSqlAndMarkdown } from './engine';

describe('data-to-sql engine', () => {
	it('converts JSON array into escaped SQL INSERT and Markdown table', () => {
		const json = JSON.stringify([
			{ id: 1, name: "O'Reilly", active: true },
			{ id: 2, name: 'OxideKit', active: false }
		]);
		const res = convertDataToSqlAndMarkdown(json, {
			tableName: 'users',
			dialect: 'postgres',
			batchInsert: true
		});
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.sql).toContain('INSERT INTO "users" ("id", "name", "active")');
			expect(res.value.sql).toContain("'O''Reilly'");
			expect(res.value.markdown).toContain('| id | name | active |');
			expect(res.value.rowCount).toBe(2);
		}
	});

	it('parses CSV input cleanly', () => {
		const csv = 'id,city\n1,Hanoi\n2,Saigon';
		const res = convertDataToSqlAndMarkdown(csv, { tableName: 'cities', dialect: 'mysql' });
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.sql).toContain('INSERT INTO `cities` (`id`, `city`)');
		}
	});
});
