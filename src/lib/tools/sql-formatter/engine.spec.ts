import { describe, expect, it } from 'vitest';
import { formatSql } from './engine';

describe('sql-formatter engine', () => {
	it('formats minified SQL with clause line breaks and uppercased keywords', () => {
		const res = formatSql(
			'select id, email from users left join orders on users.id = orders.user_id where active = 1 and role = "admin" order by id desc limit 20'
		);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value).toContain('SELECT id, email');
			expect(res.value).toContain('\nFROM users');
			expect(res.value).toContain('\nWHERE active = 1');
			expect(res.value).toContain('\n  AND role = "admin"');
		}
	});
});
