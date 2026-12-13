import type { ToolResult } from '../types';

export type SqlDialect = 'postgres' | 'mysql' | 'sqlite';

function parseCsvRows(input: string): Record<string, unknown>[] {
	const lines = input
		.replace(/\r\n/g, '\n')
		.split('\n')
		.filter((l) => l.trim().length > 0);
	if (lines.length < 2) throw new Error('CSV needs at least a header row and one data row.');

	const splitRow = (line: string): string[] => {
		const out: string[] = [];
		let cur = '';
		let inQuotes = false;
		for (let i = 0; i < line.length; i++) {
			const ch = line[i];
			if (inQuotes) {
				if (ch === '"' && line[i + 1] === '"') {
					cur += '"';
					i++;
				} else if (ch === '"') {
					inQuotes = false;
				} else {
					cur += ch;
				}
			} else if (ch === '"') {
				inQuotes = true;
			} else if (ch === ',') {
				out.push(cur.trim());
				cur = '';
			} else {
				cur += ch;
			}
		}
		out.push(cur.trim());
		return out;
	};

	const headers = splitRow(lines[0]);
	return lines.slice(1).map((line) => {
		const vals = splitRow(line);
		const row: Record<string, unknown> = {};
		headers.forEach((h, i) => {
			const raw = vals[i] ?? '';
			if (raw === '' || raw.toLowerCase() === 'null') row[h] = null;
			else if (raw === 'true') row[h] = true;
			else if (raw === 'false') row[h] = false;
			else if (/^-?\d+(\.\d+)?$/.test(raw)) row[h] = Number(raw);
			else row[h] = raw;
		});
		return row;
	});
}

function parseTabularInput(input: string): Record<string, unknown>[] {
	const trimmed = input.trim();
	if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
		const parsed: unknown = JSON.parse(trimmed);
		const arr = Array.isArray(parsed) ? parsed : [parsed];
		if (arr.length === 0) throw new Error('JSON array is empty.');
		return arr.map((item) => {
			if (typeof item !== 'object' || item === null || Array.isArray(item)) {
				throw new Error('Every JSON element must be an object.');
			}
			return item as Record<string, unknown>;
		});
	}
	return parseCsvRows(trimmed);
}

function quoteIdent(name: string, dialect: SqlDialect): string {
	if (dialect === 'mysql') return `\`${name.replace(/`/g, '``')}\``;
	return `"${name.replace(/"/g, '""')}"`;
}

function sqlLiteral(val: unknown): string {
	if (val === null || val === undefined) return 'NULL';
	if (typeof val === 'number') return Number.isFinite(val) ? String(val) : 'NULL';
	if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
	const str = typeof val === 'string' ? val : JSON.stringify(val);
	return `'${str.replace(/'/g, "''")}'`;
}

export function convertDataToSqlAndMarkdown(
	input: string,
	options: { tableName?: string; dialect?: SqlDialect; batchInsert?: boolean } = {}
): ToolResult<{ sql: string; markdown: string; rowCount: number; columns: string[] }> {
	const trimmed = input.trim();
	if (!trimmed) return { ok: true, value: { sql: '', markdown: '', rowCount: 0, columns: [] } };

	let rows: Record<string, unknown>[];
	try {
		rows = parseTabularInput(trimmed);
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : 'Invalid JSON array or CSV input.'
		};
	}

	const colSet = new Set<string>();
	for (const r of rows) {
		for (const k of Object.keys(r)) colSet.add(k);
	}
	const columns = Array.from(colSet);
	if (columns.length === 0) {
		return { ok: false, error: 'No columns detected in input.' };
	}

	const table = options.tableName?.trim() || 'items';
	const dialect = options.dialect ?? 'postgres';
	const batch = options.batchInsert ?? true;
	const qTable = quoteIdent(table, dialect);
	const qCols = columns.map((c) => quoteIdent(c, dialect)).join(', ');

	let sql: string;
	if (batch) {
		const tuples = rows.map((r) => `  (${columns.map((c) => sqlLiteral(r[c])).join(', ')})`);
		sql = `INSERT INTO ${qTable} (${qCols})\nVALUES\n${tuples.join(',\n')};`;
	} else {
		sql = rows
			.map(
				(r) =>
					`INSERT INTO ${qTable} (${qCols}) VALUES (${columns.map((c) => sqlLiteral(r[c])).join(', ')});`
			)
			.join('\n');
	}

	const mdCell = (v: unknown): string => {
		if (v === null || v === undefined) return '';
		const str = typeof v === 'string' ? v : JSON.stringify(v);
		return str.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
	};

	const mdLines = [
		`| ${columns.map((c) => c.replace(/\|/g, '\\|')).join(' | ')} |`,
		`| ${columns.map(() => '---').join(' | ')} |`,
		...rows.map((r) => `| ${columns.map((c) => mdCell(r[c])).join(' | ')} |`)
	];

	return {
		ok: true,
		value: {
			sql,
			markdown: mdLines.join('\n'),
			rowCount: rows.length,
			columns
		}
	};
}
