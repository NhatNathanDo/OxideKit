import type { ToolResult } from '../types';

export type ColumnAlign = 'left' | 'center' | 'right';

export interface MarkdownTableOptions {
	delimiter?: 'auto' | ',' | '\t' | '|';
	alignments?: ColumnAlign[];
	compact?: boolean;
}

function parseDelimitedRow(line: string, sep: string): string[] {
	if (sep === '|') {
		return line
			.replace(/^\||\|$/g, '')
			.split('|')
			.map((c) => c.trim());
	}
	const cells: string[] = [];
	let cur = '';
	let inQuotes = false;
	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (ch === '"') {
			if (inQuotes && line[i + 1] === '"') {
				cur += '"';
				i++;
			} else {
				inQuotes = !inQuotes;
			}
		} else if (ch === sep && !inQuotes) {
			cells.push(cur.trim());
			cur = '';
		} else {
			cur += ch;
		}
	}
	cells.push(cur.trim());
	return cells;
}

export function buildMarkdownTable(
	input: string,
	options: MarkdownTableOptions = {}
): ToolResult<{ markdown: string; columns: number; rows: number }> {
	const rawLines = input
		.split(/\r?\n/)
		.map((l) => l.trimEnd())
		.filter((l) => l.trim().length > 0);

	if (rawLines.length === 0) {
		return { ok: false, error: 'Paste CSV, TSV, or pipe-separated rows to build a table.' };
	}

	let sep = options.delimiter ?? 'auto';
	if (sep === 'auto') {
		const first = rawLines[0];
		if (first.includes('\t')) sep = '\t';
		else if (first.includes('|')) sep = '|';
		else sep = ',';
	}

	const grid = rawLines.map((line) => parseDelimitedRow(line, sep));
	const colCount = Math.max(...grid.map((r) => r.length));
	if (colCount === 0) return { ok: false, error: 'No columns detected.' };

	const normalized = grid.map((r) => {
		const padded = [...r];
		while (padded.length < colCount) padded.push('');
		return padded.map((c) => c.replace(/\|/g, '\\|'));
	});

	const widths = Array.from({ length: colCount }, (_, col) =>
		Math.max(3, ...normalized.map((r) => r[col].length))
	);

	const alignments = options.alignments ?? [];
	const compact = options.compact ?? false;

	const formatRow = (cells: string[]) =>
		compact
			? `|${cells.join('|')}|`
			: `| ${cells.map((c, i) => c.padEnd(widths[i], ' ')).join(' | ')} |`;

	const sepRow = widths.map((w, i) => {
		const align = alignments[i] ?? 'left';
		const dashes = '-'.repeat(compact ? 3 : w);
		if (align === 'center') return `:${dashes.slice(1, -1) || '-'}:`;
		if (align === 'right') return `${dashes.slice(0, -1) || '--'}:`;
		return dashes;
	});

	const header = formatRow(normalized[0]);
	const separatorLine = compact ? `|${sepRow.join('|')}|` : `| ${sepRow.join(' | ')} |`;
	const bodyLines = normalized.slice(1).map(formatRow);

	return {
		ok: true,
		value: {
			markdown: [header, separatorLine, ...bodyLines].join('\n'),
			columns: colCount,
			rows: Math.max(0, normalized.length - 1)
		}
	};
}
