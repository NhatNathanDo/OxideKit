import { checkInputSize, type ToolResult } from '../types';

export type CsvDelimiter = ',' | ';' | '\t';

export interface JsonToCsvOptions {
	delimiter: CsvDelimiter;
	flatten: boolean;
	includeHeader: boolean;
}

export interface CsvToJsonOptions {
	delimiter: CsvDelimiter;
	hasHeader: boolean;
}

function flattenObject(obj: Record<string, unknown>, prefix = ''): Record<string, unknown> {
	const result: Record<string, unknown> = {};
	for (const [key, val] of Object.entries(obj)) {
		const fullKey = prefix ? `${prefix}.${key}` : key;
		if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
			Object.assign(result, flattenObject(val as Record<string, unknown>, fullKey));
		} else {
			result[fullKey] = val;
		}
	}
	return result;
}

function escapeCsvCell(value: unknown, delimiter: CsvDelimiter): string {
	if (value === null || value === undefined) return '';
	const str =
		typeof value === 'object'
			? JSON.stringify(value)
			: typeof value === 'string'
				? value
				: typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint'
					? String(value)
					: '';
	if (str.includes(delimiter) || str.includes('"') || str.includes('\n') || str.includes('\r')) {
		return `"${str.replaceAll('"', '""')}"`;
	}
	return str;
}

export function jsonToCsv(
	input: string,
	options: JsonToCsvOptions = { delimiter: ',', flatten: true, includeHeader: true }
): ToolResult<string> {
	if (!input.trim()) return { ok: true, value: '' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	let parsed: unknown;
	try {
		parsed = JSON.parse(input);
	} catch (err) {
		return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON' };
	}

	if (!Array.isArray(parsed)) {
		return {
			ok: false,
			error: 'JSON to CSV requires a root JSON array of objects (e.g., [{"id":1,"name":"Alice"}]).'
		};
	}

	if (parsed.length === 0) {
		return { ok: true, value: '' };
	}

	const rows: Record<string, unknown>[] = parsed.map((item) => {
		if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
			return options.flatten
				? flattenObject(item as Record<string, unknown>)
				: (item as Record<string, unknown>);
		}
		return { value: item };
	});

	const headers: string[] = [];
	const headerSet = new Set<string>();
	for (const row of rows) {
		for (const key of Object.keys(row)) {
			if (!headerSet.has(key)) {
				headerSet.add(key);
				headers.push(key);
			}
		}
	}

	const lines: string[] = [];
	if (options.includeHeader) {
		lines.push(headers.map((h) => escapeCsvCell(h, options.delimiter)).join(options.delimiter));
	}
	for (const row of rows) {
		lines.push(
			headers.map((h) => escapeCsvCell(row[h], options.delimiter)).join(options.delimiter)
		);
	}

	return { ok: true, value: lines.join('\n') };
}

function parseCsvRows(input: string, delimiter: CsvDelimiter): string[][] {
	const rows: string[][] = [];
	let currentRow: string[] = [];
	let currentField = '';
	let inQuotes = false;

	for (let i = 0; i < input.length; i++) {
		const ch = input[i];
		const next = input[i + 1];

		if (inQuotes) {
			if (ch === '"' && next === '"') {
				currentField += '"';
				i++;
			} else if (ch === '"') {
				inQuotes = false;
			} else {
				currentField += ch;
			}
		} else {
			if (ch === '"') {
				inQuotes = true;
			} else if (ch === delimiter) {
				currentRow.push(currentField);
				currentField = '';
			} else if (ch === '\r' && next === '\n') {
				currentRow.push(currentField);
				rows.push(currentRow);
				currentRow = [];
				currentField = '';
				i++;
			} else if (ch === '\n' || ch === '\r') {
				currentRow.push(currentField);
				rows.push(currentRow);
				currentRow = [];
				currentField = '';
			} else {
				currentField += ch;
			}
		}
	}

	if (inQuotes) {
		throw new Error('Unclosed quote in CSV input');
	}

	if (currentField.length > 0 || currentRow.length > 0) {
		currentRow.push(currentField);
		rows.push(currentRow);
	}

	return rows.filter((r) => !(r.length === 1 && r[0] === ''));
}

export function csvToJson(
	input: string,
	options: CsvToJsonOptions = { delimiter: ',', hasHeader: true }
): ToolResult<string> {
	if (!input.trim()) return { ok: true, value: '' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	try {
		const rows = parseCsvRows(input, options.delimiter);
		if (rows.length === 0) return { ok: true, value: '[]' };

		if (!options.hasHeader) {
			return { ok: true, value: JSON.stringify(rows, null, 2) };
		}

		const headers = rows[0];
		const records = rows.slice(1).map((row) => {
			const obj: Record<string, string> = {};
			headers.forEach((h, idx) => {
				obj[h || `col_${idx + 1}`] = row[idx] ?? '';
			});
			return obj;
		});

		return { ok: true, value: JSON.stringify(records, null, 2) };
	} catch (err) {
		return { ok: false, error: err instanceof Error ? err.message : 'Invalid CSV syntax' };
	}
}
