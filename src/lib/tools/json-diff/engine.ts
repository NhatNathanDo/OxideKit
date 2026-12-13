import { diffLines } from 'diff';
import { formatJson } from '../json-formatter/engine';
import type { ToolResult } from '../types';

export interface DiffLine {
	type: 'added' | 'removed' | 'unchanged';
	value: string;
	leftLine?: number;
	rightLine?: number;
}

export interface JsonDiffOutput {
	lines: DiffLine[];
	addedCount: number;
	removedCount: number;
	identical: boolean;
}

export interface JsonDiffOptions {
	ignoreKeyOrder: boolean;
}

export function compareJson(
	leftInput: string,
	rightInput: string,
	options: JsonDiffOptions = { ignoreKeyOrder: true }
): ToolResult<JsonDiffOutput> {
	if (!leftInput.trim() && !rightInput.trim()) {
		return { ok: true, value: { lines: [], addedCount: 0, removedCount: 0, identical: true } };
	}

	const leftFormatted = formatJson(leftInput, { indent: '2', sortKeys: options.ignoreKeyOrder });
	if (!leftFormatted.ok) {
		return {
			ok: false,
			error: `Left JSON error: ${leftFormatted.error}`,
			line: leftFormatted.line,
			column: leftFormatted.column
		};
	}

	const rightFormatted = formatJson(rightInput, { indent: '2', sortKeys: options.ignoreKeyOrder });
	if (!rightFormatted.ok) {
		return {
			ok: false,
			error: `Right JSON error: ${rightFormatted.error}`,
			line: rightFormatted.line,
			column: rightFormatted.column
		};
	}

	const parts = diffLines(leftFormatted.value, rightFormatted.value);
	const lines: DiffLine[] = [];
	let leftNo = 1;
	let rightNo = 1;
	let addedCount = 0;
	let removedCount = 0;

	for (const part of parts) {
		const rawLines = part.value.split('\n');
		if (rawLines[rawLines.length - 1] === '') rawLines.pop();

		for (const lineText of rawLines) {
			if (part.added) {
				addedCount++;
				lines.push({ type: 'added', value: lineText, rightLine: rightNo++ });
			} else if (part.removed) {
				removedCount++;
				lines.push({ type: 'removed', value: lineText, leftLine: leftNo++ });
			} else {
				lines.push({
					type: 'unchanged',
					value: lineText,
					leftLine: leftNo++,
					rightLine: rightNo++
				});
			}
		}
	}

	return {
		ok: true,
		value: {
			lines,
			addedCount,
			removedCount,
			identical: addedCount === 0 && removedCount === 0
		}
	};
}
