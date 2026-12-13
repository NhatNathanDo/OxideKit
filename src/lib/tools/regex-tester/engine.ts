import { checkInputSize, type ToolResult } from '../types';

export interface RegexMatchItem {
	index: number;
	end: number;
	match: string;
	groups: string[];
	namedGroups: Record<string, string>;
}

export interface RegexTestOutput {
	matches: RegexMatchItem[];
	replaced?: string;
	truncated: boolean;
}

export interface RegexTestInput {
	pattern: string;
	flags: string;
	text: string;
	replacement?: string;
}

const MAX_MATCHES = 2000;
const ALLOWED_FLAGS = new Set(['g', 'i', 'm', 's', 'u']);

export function sanitizeFlags(flags: string): string {
	const unique = new Set<string>();
	for (const ch of flags) {
		if (ALLOWED_FLAGS.has(ch)) unique.add(ch);
	}
	return Array.from(unique).join('');
}

export function evaluateRegexSync(input: RegexTestInput): ToolResult<RegexTestOutput> {
	const sizeCheck = checkInputSize(input.text);
	if (!sizeCheck.ok) return sizeCheck;

	if (!input.pattern) {
		return { ok: true, value: { matches: [], truncated: false } };
	}

	const cleanFlags = sanitizeFlags(input.flags);
	let regex: RegExp;
	try {
		regex = new RegExp(input.pattern, cleanFlags);
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : 'Invalid regular expression syntax'
		};
	}

	const matches: RegexMatchItem[] = [];
	let truncated = false;

	if (cleanFlags.includes('g')) {
		let m: RegExpExecArray | null;
		while ((m = regex.exec(input.text)) !== null) {
			matches.push({
				index: m.index,
				end: m.index + m[0].length,
				match: m[0],
				groups: m.slice(1).map((g) => g ?? ''),
				namedGroups: m.groups ? { ...m.groups } : {}
			});
			// Prevent infinite loop on zero-length matches
			if (m[0].length === 0) {
				regex.lastIndex++;
			}
			if (matches.length >= MAX_MATCHES) {
				truncated = true;
				break;
			}
		}
	} else {
		const m = regex.exec(input.text);
		if (m) {
			matches.push({
				index: m.index,
				end: m.index + m[0].length,
				match: m[0],
				groups: m.slice(1).map((g) => g ?? ''),
				namedGroups: m.groups ? { ...m.groups } : {}
			});
		}
	}

	let replaced: string | undefined;
	if (input.replacement !== undefined && input.replacement.length > 0) {
		const replaceRegex = new RegExp(input.pattern, cleanFlags);
		replaced = input.text.replace(replaceRegex, input.replacement);
	}

	return { ok: true, value: { matches, replaced, truncated } };
}
