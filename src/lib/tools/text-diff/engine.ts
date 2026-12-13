import { diffLines } from 'diff';
import { checkInputSize, type ToolResult } from '../types';

export interface TextDiffLine {
	type: 'added' | 'removed' | 'unchanged';
	value: string;
	leftLine?: number;
	rightLine?: number;
}

export interface TextDiffResult {
	lines: TextDiffLine[];
	addedCount: number;
	removedCount: number;
	identical: boolean;
}

export interface TextDiffOptions {
	ignoreWhitespace: boolean;
	ignoreCase: boolean;
}

export function compareText(
	original: string,
	modified: string,
	options: TextDiffOptions = { ignoreWhitespace: false, ignoreCase: false }
): ToolResult<TextDiffResult> {
	const leftCheck = checkInputSize(original);
	if (!leftCheck.ok) return leftCheck;
	const rightCheck = checkInputSize(modified);
	if (!rightCheck.ok) return rightCheck;

	if (!original && !modified) {
		return { ok: true, value: { lines: [], addedCount: 0, removedCount: 0, identical: true } };
	}

	const leftText = options.ignoreCase ? original.toLowerCase() : original;
	const rightText = options.ignoreCase ? modified.toLowerCase() : modified;
	const parts = diffLines(leftText, rightText, {
		ignoreWhitespace: options.ignoreWhitespace
	});

	const lines: TextDiffLine[] = [];
	let leftNo = 1;
	let rightNo = 1;
	let addedCount = 0;
	let removedCount = 0;

	for (const part of parts) {
		const split = part.value.split('\n');
		if (split[split.length - 1] === '') split.pop();
		for (const text of split) {
			if (part.added) {
				addedCount++;
				lines.push({ type: 'added', value: text, rightLine: rightNo++ });
			} else if (part.removed) {
				removedCount++;
				lines.push({ type: 'removed', value: text, leftLine: leftNo++ });
			} else {
				lines.push({ type: 'unchanged', value: text, leftLine: leftNo++, rightLine: rightNo++ });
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
