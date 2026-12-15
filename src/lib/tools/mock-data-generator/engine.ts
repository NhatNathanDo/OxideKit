import type { ToolResult } from '../types';

export type MockFieldType =
	'uuid' | 'name' | 'email' | 'phone' | 'date' | 'boolean' | 'number' | 'city' | 'url';

export interface MockFieldSpec {
	name: string;
	type: MockFieldType;
}

export type MockExportFormat = 'json' | 'csv' | 'sql';

const FIRST_NAMES = [
	'Maya',
	'Liam',
	'Elena',
	'Noah',
	'Kai',
	'Sora',
	'Aria',
	'Lucas',
	'Minh',
	'Linh'
];
const LAST_NAMES = [
	'Nguyen',
	'Tran',
	'Chen',
	'Patel',
	'Kim',
	'Garcia',
	'Miller',
	'Taylor',
	'Sato',
	'Lee'
];
const CITIES = [
	'Singapore',
	'Tokyo',
	'Ho Chi Minh City',
	'Berlin',
	'London',
	'Seattle',
	'Toronto',
	'Sydney'
];
const DOMAINS = ['oxidekit.dev', 'example.com', 'acme.io', 'devmail.org'];

function randomInt(maxExclusive: number): number {
	const arr = new Uint32Array(1);
	crypto.getRandomValues(arr);
	return arr[0] % maxExclusive;
}

function pick<T>(items: T[]): T {
	return items[randomInt(items.length)];
}

function generateValue(type: MockFieldType): string | number | boolean {
	switch (type) {
		case 'uuid':
			return crypto.randomUUID();
		case 'name':
			return `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
		case 'email': {
			const f = pick(FIRST_NAMES).toLowerCase();
			const l = pick(LAST_NAMES).toLowerCase();
			return `${f}.${l}${randomInt(999)}@${pick(DOMAINS)}`;
		}
		case 'phone':
			return `+1-${200 + randomInt(799)}-${100 + randomInt(899)}-${1000 + randomInt(8999)}`;
		case 'date': {
			const offsetDays = randomInt(365);
			const d = new Date(Date.now() - offsetDays * 86_400_000);
			return d.toISOString().slice(0, 10);
		}
		case 'boolean':
			return randomInt(2) === 1;
		case 'number':
			return 1 + randomInt(10_000);
		case 'city':
			return pick(CITIES);
		case 'url':
			return `https://${pick(DOMAINS)}/items/${100 + randomInt(900)}`;
	}
}

export function generateMockDataset(
	fields: MockFieldSpec[],
	count: number,
	format: MockExportFormat,
	tableName = 'mock_records'
): ToolResult<string> {
	const validFields = fields.filter((f) => f.name.trim().length > 0);
	if (validFields.length === 0) {
		return { ok: false, error: 'Add at least one field with a name.' };
	}

	const safeCount = Math.min(Math.max(Math.floor(count), 1), 200);
	const rows: Array<Record<string, string | number | boolean>> = [];

	for (let i = 0; i < safeCount; i++) {
		const row: Record<string, string | number | boolean> = {};
		for (const f of validFields) {
			row[f.name.trim()] = generateValue(f.type);
		}
		rows.push(row);
	}

	if (format === 'json') {
		return { ok: true, value: JSON.stringify(rows, null, 2) };
	}

	const headers = validFields.map((f) => f.name.trim());
	if (format === 'csv') {
		const escapeCsv = (v: string | number | boolean) => {
			const s = String(v);
			return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
		};
		const lines = [
			headers.map(escapeCsv).join(','),
			...rows.map((r) => headers.map((h) => escapeCsv(r[h])).join(','))
		];
		return { ok: true, value: lines.join('\n') };
	}

	const safeTable = tableName.replace(/[^a-zA-Z0-9_]/g, '') || 'mock_records';
	const cols = headers.map((h) => `"${h.replaceAll('"', '')}"`).join(', ');
	const sqlLines = rows.map((r) => {
		const vals = headers
			.map((h) => {
				const v = r[h];
				if (typeof v === 'number') return String(v);
				if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
				return `'${String(v).replaceAll("'", "''")}'`;
			})
			.join(', ');
		return `INSERT INTO ${safeTable} (${cols}) VALUES (${vals});`;
	});
	return { ok: true, value: sqlLines.join('\n') };
}
