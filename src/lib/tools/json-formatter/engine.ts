import { checkInputSize, utf8ByteLength, type ToolResult } from '../types';
import type { JsonTreeNode } from '../json-tree/engine';

export type JsonIndent = '2' | '4' | 'tab';

export type JsonTokenType = 'key' | 'string' | 'number' | 'boolean' | 'null' | 'punct';

export interface JsonToken {
	type: JsonTokenType;
	text: string;
}

export interface CursorLineCol {
	line: number;
	column: number;
}

export interface JsonFormatOptions {
	indent: JsonIndent;
	sortKeys: boolean;
}

export interface JsonFormatMeta {
	inputBytes: number;
	outputBytes: number;
	valid: true;
}

function sortKeysDeep(value: unknown): unknown {
	if (Array.isArray(value)) {
		return value.map(sortKeysDeep);
	}
	if (value !== null && typeof value === 'object') {
		const sorted: Record<string, unknown> = {};
		for (const key of Object.keys(value).sort()) {
			sorted[key] = sortKeysDeep((value as Record<string, unknown>)[key]);
		}
		return sorted;
	}
	return value;
}

export function extractJsonErrorLocation(
	input: string,
	message: string
): { line?: number; column?: number } {
	// SpiderMonkey / Safari style: "at line X column Y"
	const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
	if (lineColMatch) {
		return {
			line: Number.parseInt(lineColMatch[1], 10),
			column: Number.parseInt(lineColMatch[2], 10)
		};
	}

	// V8 style: "at position N"
	const posMatch = message.match(/position\s+(\d+)/i);
	if (posMatch) {
		const pos = Math.min(Number.parseInt(posMatch[1], 10), input.length);
		let line = 1;
		let column = 1;
		for (let i = 0; i < pos; i++) {
			if (input[i] === '\n') {
				line++;
				column = 1;
			} else {
				column++;
			}
		}
		return { line, column };
	}

	return {};
}

function parseJsonSafe(input: string): ToolResult<unknown> {
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	try {
		return { ok: true, value: JSON.parse(input) };
	} catch (err) {
		const message = err instanceof Error ? err.message : 'Invalid JSON syntax';
		const loc = extractJsonErrorLocation(input, message);
		return { ok: false, error: message, ...loc };
	}
}

export function formatJson(
	input: string,
	options: JsonFormatOptions = { indent: '2', sortKeys: false }
): ToolResult<string, JsonFormatMeta> {
	if (!input.trim()) {
		return { ok: true, value: '', meta: { inputBytes: 0, outputBytes: 0, valid: true } };
	}

	const parsed = parseJsonSafe(input);
	if (!parsed.ok) return parsed;

	const data = options.sortKeys ? sortKeysDeep(parsed.value) : parsed.value;
	const space = options.indent === 'tab' ? '\t' : Number(options.indent);
	const output = JSON.stringify(data, null, space);

	return {
		ok: true,
		value: output,
		meta: {
			inputBytes: utf8ByteLength(input),
			outputBytes: utf8ByteLength(output),
			valid: true
		}
	};
}

export function minifyJson(input: string): ToolResult<string, JsonFormatMeta> {
	if (!input.trim()) {
		return { ok: true, value: '', meta: { inputBytes: 0, outputBytes: 0, valid: true } };
	}

	const parsed = parseJsonSafe(input);
	if (!parsed.ok) return parsed;

	const output = JSON.stringify(parsed.value);
	return {
		ok: true,
		value: output,
		meta: {
			inputBytes: utf8ByteLength(input),
			outputBytes: utf8ByteLength(output),
			valid: true
		}
	};
}

export function validateJson(input: string): ToolResult<{ valid: true; type: string }> {
	if (!input.trim()) {
		return { ok: false, error: 'Input is empty' };
	}
	const parsed = parseJsonSafe(input);
	if (!parsed.ok) return parsed;

	const val = parsed.value;
	const type = Array.isArray(val) ? 'array' : val === null ? 'null' : typeof val;
	return { ok: true, value: { valid: true, type } };
}

const JSON_TOKEN_RE =
	/("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*")(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?/g;

export function tokenizeJson(code: string): JsonToken[] {
	if (!code) return [];
	const out: JsonToken[] = [];
	let last = 0;

	for (const m of code.matchAll(JSON_TOKEN_RE)) {
		const idx = m.index ?? 0;
		if (idx > last) {
			out.push({ type: 'punct', text: code.slice(last, idx) });
		}
		const raw = m[0];
		const strPart = m[1];
		const colonPart = m[2];

		if (strPart !== undefined) {
			if (colonPart !== undefined) {
				out.push({ type: 'key', text: strPart });
				out.push({ type: 'punct', text: colonPart });
			} else {
				out.push({ type: 'string', text: strPart });
			}
		} else if (raw === 'true' || raw === 'false') {
			out.push({ type: 'boolean', text: raw });
		} else if (raw === 'null') {
			out.push({ type: 'null', text: raw });
		} else {
			out.push({ type: 'number', text: raw });
		}
		last = idx + raw.length;
	}

	if (last < code.length) {
		out.push({ type: 'punct', text: code.slice(last) });
	}
	return out;
}

export function getCursorLineCol(text: string, offset: number): CursorLineCol {
	const clamped = Math.max(0, Math.min(offset, text.length));
	let line = 1;
	let column = 1;
	for (let i = 0; i < clamped; i++) {
		if (text[i] === '\n') {
			line++;
			column = 1;
		} else {
			column++;
		}
	}
	return { line, column };
}

function matchesQuery(val: unknown, q: string): boolean {
	if (val === null) return 'null'.includes(q);
	if (typeof val === 'string') return val.toLowerCase().includes(q);
	if (typeof val === 'number' || typeof val === 'boolean')
		return String(val).toLowerCase().includes(q);
	return false;
}

export function filterJsonValue(value: unknown, query: string): unknown {
	const q = query.trim().toLowerCase();
	if (!q) return value;

	if (Array.isArray(value)) {
		const kept: unknown[] = [];
		for (const item of value) {
			const filtered = filterJsonValue(item, q);
			if (filtered !== undefined) {
				kept.push(filtered);
			}
		}
		return kept.length > 0 ? kept : undefined;
	}

	if (value !== null && typeof value === 'object') {
		const out: Record<string, unknown> = {};
		let hasMatch = false;
		for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
			if (k.toLowerCase().includes(q)) {
				out[k] = v;
				hasMatch = true;
			} else {
				const filtered = filterJsonValue(v, q);
				if (filtered !== undefined) {
					out[k] = filtered;
					hasMatch = true;
				}
			}
		}
		return hasMatch ? out : undefined;
	}

	return matchesQuery(value, q) ? value : undefined;
}

export function filterJsonTree(
	node: JsonTreeNode,
	query: string
): { node: JsonTreeNode | null; matchCount: number } {
	const q = query.trim().toLowerCase();
	if (!q) return { node, matchCount: 0 };

	let matchCount = 0;

	function visit(current: JsonTreeNode, isRoot: boolean): JsonTreeNode | null {
		const keyMatches = !isRoot && current.key.toLowerCase().includes(q);
		const valueMatches =
			current.type !== 'object' &&
			current.type !== 'array' &&
			(current.value === null
				? 'null'.includes(q)
				: String(current.value).toLowerCase().includes(q));

		if (current.children && current.children.length > 0) {
			const keptChildren: JsonTreeNode[] = [];
			for (const child of current.children) {
				const filteredChild = visit(child, false);
				if (filteredChild) keptChildren.push(filteredChild);
			}
			if (keyMatches) {
				matchCount++;
				return {
					...current,
					children: keptChildren.length > 0 ? keptChildren : current.children,
					childCount: keptChildren.length > 0 ? keptChildren.length : current.childCount
				};
			}
			if (keptChildren.length > 0) {
				return {
					...current,
					children: keptChildren,
					childCount: keptChildren.length
				};
			}
			return null;
		}

		if (keyMatches || valueMatches) {
			matchCount++;
			return current;
		}
		return null;
	}

	const filteredRoot = visit(node, true);
	return { node: filteredRoot, matchCount };
}
