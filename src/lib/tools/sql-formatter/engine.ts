import { checkInputSize, type ToolResult } from '../types';

const NEWLINE_CLAUSES = [
	'SELECT',
	'FROM',
	'WHERE',
	'LEFT JOIN',
	'RIGHT JOIN',
	'INNER JOIN',
	'OUTER JOIN',
	'FULL JOIN',
	'CROSS JOIN',
	'JOIN',
	'ON',
	'GROUP BY',
	'ORDER BY',
	'HAVING',
	'LIMIT',
	'OFFSET',
	'UNION ALL',
	'UNION',
	'INSERT INTO',
	'VALUES',
	'UPDATE',
	'SET',
	'DELETE FROM',
	'RETURNING'
];

const INDENT_CLAUSES = new Set(['AND', 'OR']);

export function formatSql(input: string, uppercaseKeywords = true): ToolResult<string> {
	if (!input.trim()) return { ok: true, value: '' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	// Collapse whitespace outside string literals
	let sql = input.replace(/\s+/g, ' ').trim();

	// Uppercase major clauses & place on new lines
	for (const clause of NEWLINE_CLAUSES) {
		const re = new RegExp(`\\b${clause.replace(' ', '\\s+')}\\b`, 'gi');
		sql = sql.replace(re, (m) => `\n${uppercaseKeywords ? clause : m}`);
	}

	for (const kw of INDENT_CLAUSES) {
		const re = new RegExp(`\\b${kw}\\b`, 'gi');
		sql = sql.replace(re, (m) => `\n  ${uppercaseKeywords ? kw : m}`);
	}

	// Format comma-separated SELECT columns nicely
	const lines = sql
		.split('\n')
		.map((l) => l.trimEnd())
		.filter((l) => l.trim().length > 0);

	return { ok: true, value: lines.join('\n').trim() };
}
