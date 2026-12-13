export type LineSortOrder = 'none' | 'asc' | 'desc' | 'natural' | 'reverse';

export interface LineToolOptions {
	deduplicate: boolean;
	caseSensitive: boolean;
	trim: boolean;
	removeEmpty: boolean;
	sort: LineSortOrder;
}

export interface LineToolResult {
	output: string;
	originalCount: number;
	resultCount: number;
	removedCount: number;
}

const naturalCollator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export function processLines(input: string, options: LineToolOptions): LineToolResult {
	if (!input) {
		return { output: '', originalCount: 0, resultCount: 0, removedCount: 0 };
	}

	let lines = input.split(/\r?\n/);
	const originalCount = lines.length;

	if (options.trim) {
		lines = lines.map((l) => l.trim());
	}
	if (options.removeEmpty) {
		lines = lines.filter((l) => l.length > 0);
	}
	if (options.deduplicate) {
		const seen = new Set<string>();
		const unique: string[] = [];
		for (const line of lines) {
			const key = options.caseSensitive ? line : line.toLowerCase();
			if (!seen.has(key)) {
				seen.add(key);
				unique.push(line);
			}
		}
		lines = unique;
	}

	if (options.sort === 'asc') {
		lines = [...lines].sort((a, b) =>
			options.caseSensitive ? a.localeCompare(b) : a.toLowerCase().localeCompare(b.toLowerCase())
		);
	} else if (options.sort === 'desc') {
		lines = [...lines].sort((a, b) =>
			options.caseSensitive ? b.localeCompare(a) : b.toLowerCase().localeCompare(a.toLowerCase())
		);
	} else if (options.sort === 'natural') {
		lines = [...lines].sort((a, b) => naturalCollator.compare(a, b));
	} else if (options.sort === 'reverse') {
		lines = [...lines].reverse();
	}

	return {
		output: lines.join('\n'),
		originalCount,
		resultCount: lines.length,
		removedCount: originalCount - lines.length
	};
}
