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

class JsonRepairParser {
	private i = 0;
	private readonly src: string;
	private readonly len: number;

	constructor(src: string) {
		this.src = src;
		this.len = src.length;
	}

	repair(): string {
		this.skipWsAndComments();
		// Strip JSONP wrapper like `callback({...});`
		const saved = this.i;
		if (this.isIdentStart(this.src[this.i] ?? '')) {
			while (this.i < this.len && this.isIdentChar(this.src[this.i] ?? '')) this.i++;
			this.skipWsAndComments();
			if (this.src[this.i] === '(') {
				this.i++;
				this.skipWsAndComments();
			} else {
				this.i = saved;
			}
		}

		const val = this.parseValue();
		return val;
	}

	private skipWsAndComments(): void {
		while (this.i < this.len) {
			const ch = this.src[this.i];
			if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
				this.i++;
			} else if (ch === '/' && this.src[this.i + 1] === '/') {
				this.i += 2;
				while (this.i < this.len && this.src[this.i] !== '\n') this.i++;
			} else if (ch === '/' && this.src[this.i + 1] === '*') {
				this.i += 2;
				while (this.i < this.len && !(this.src[this.i] === '*' && this.src[this.i + 1] === '/')) {
					this.i++;
				}
				this.i += 2;
			} else {
				break;
			}
		}
	}

	private isIdentStart(ch: string): boolean {
		return /[a-zA-Z_$]/.test(ch);
	}

	private isIdentChar(ch: string): boolean {
		return /[a-zA-Z0-9_$.-]/.test(ch);
	}

	private parseValue(): string {
		this.skipWsAndComments();
		if (this.i >= this.len) return 'null';

		const ch = this.src[this.i];
		if (ch === '{') return this.parseObject();
		if (ch === '[') return this.parseArray();
		if (ch === '"' || ch === "'" || ch === '`') return this.parseString(ch);
		if (ch === '-' || ch === '+' || ch === '.' || (ch >= '0' && ch <= '9')) {
			return this.parseNumberOrWord();
		}
		return this.parseWord();
	}

	private parseObject(): string {
		this.i++; // '{'
		const entries: string[] = [];
		while (this.i < this.len) {
			this.skipWsAndComments();
			if (this.i >= this.len) break;
			if (this.src[this.i] === '}') {
				this.i++;
				break;
			}
			if (this.src[this.i] === ',') {
				this.i++;
				continue;
			}

			const key = this.parseKey();
			this.skipWsAndComments();
			if (this.src[this.i] === ':') {
				this.i++;
			}
			const val = this.parseValue();
			entries.push(`${key}:${val}`);

			this.skipWsAndComments();
			if (this.src[this.i] === ',') {
				this.i++;
			}
		}
		return `{${entries.join(',')}}`;
	}

	private parseArray(): string {
		this.i++; // '['
		const items: string[] = [];
		while (this.i < this.len) {
			this.skipWsAndComments();
			if (this.i >= this.len) break;
			if (this.src[this.i] === ']') {
				this.i++;
				break;
			}
			if (this.src[this.i] === ',') {
				this.i++;
				continue;
			}

			items.push(this.parseValue());
			this.skipWsAndComments();
			if (this.src[this.i] === ',') {
				this.i++;
			}
		}
		return `[${items.join(',')}]`;
	}

	private parseKey(): string {
		this.skipWsAndComments();
		const ch = this.src[this.i] ?? '';
		if (ch === '"' || ch === "'" || ch === '`') {
			return this.parseString(ch);
		}
		const start = this.i;
		while (this.i < this.len) {
			const c = this.src[this.i];
			if (
				c === ':' ||
				c === ',' ||
				c === '}' ||
				c === ']' ||
				c === ' ' ||
				c === '\t' ||
				c === '\n' ||
				c === '\r'
			) {
				break;
			}
			this.i++;
		}
		const raw = this.src.slice(start, this.i);
		return JSON.stringify(raw);
	}

	private parseString(quote: string): string {
		this.i++; // opening quote
		let out = '';
		while (this.i < this.len) {
			const ch = this.src[this.i];
			if (ch === quote) {
				this.i++;
				break;
			}
			if (ch === '\\') {
				this.i++;
				if (this.i >= this.len) break;
				const esc = this.src[this.i];
				this.i++;
				switch (esc) {
					case '"':
					case '\\':
					case '/':
						out += esc;
						break;
					case "'":
					case '`':
						out += esc;
						break;
					case 'b':
						out += '\b';
						break;
					case 'f':
						out += '\f';
						break;
					case 'n':
						out += '\n';
						break;
					case 'r':
						out += '\r';
						break;
					case 't':
						out += '\t';
						break;
					case 'u': {
						const hex = this.src.slice(this.i, this.i + 4);
						if (/^[0-9a-fA-F]{4}$/.test(hex)) {
							out += String.fromCharCode(Number.parseInt(hex, 16));
							this.i += 4;
						} else {
							out += 'u';
						}
						break;
					}
					default:
						out += esc;
						break;
				}
			} else {
				out += ch;
				this.i++;
			}
		}
		return JSON.stringify(out);
	}

	private parseNumberOrWord(): string {
		const start = this.i;
		while (this.i < this.len) {
			const c = this.src[this.i];
			if (
				c === ',' ||
				c === '}' ||
				c === ']' ||
				c === ')' ||
				c === ' ' ||
				c === '\t' ||
				c === '\n' ||
				c === '\r' ||
				c === ':'
			) {
				break;
			}
			this.i++;
		}
		let raw = this.src.slice(start, this.i);
		if (raw.startsWith('+')) raw = raw.slice(1);
		if (raw.startsWith('.')) raw = `0${raw}`;
		if (raw.startsWith('-.')) raw = `-0${raw.slice(1)}`;
		if (raw.endsWith('.')) raw = `${raw}0`;
		if (/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(raw)) {
			return raw;
		}
		return this.normalizeWord(raw);
	}

	private parseWord(): string {
		const start = this.i;
		while (this.i < this.len) {
			const c = this.src[this.i];
			if (
				c === ',' ||
				c === '}' ||
				c === ']' ||
				c === ')' ||
				c === ':' ||
				c === ' ' ||
				c === '\t' ||
				c === '\n' ||
				c === '\r'
			) {
				break;
			}
			this.i++;
		}
		const raw = this.src.slice(start, this.i);
		if (!raw) {
			this.i++;
			return 'null';
		}
		return this.normalizeWord(raw);
	}

	private normalizeWord(raw: string): string {
		const lower = raw.toLowerCase();
		if (lower === 'true') return 'true';
		if (lower === 'false') return 'false';
		if (
			lower === 'null' ||
			lower === 'none' ||
			lower === 'undefined' ||
			lower === 'nan' ||
			lower === 'infinity' ||
			lower === '-infinity'
		) {
			return 'null';
		}
		return JSON.stringify(raw);
	}
}

export function repairJson(input: string, indent: JsonIndent = '2'): ToolResult<string> {
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;
	if (!input.trim()) return { ok: true, value: '' };

	try {
		const repaired = new JsonRepairParser(input).repair();
		const parsed: unknown = JSON.parse(repaired);
		const space = indent === 'tab' ? '\t' : Number(indent);
		return { ok: true, value: JSON.stringify(parsed, null, space) };
	} catch (err) {
		return {
			ok: false,
			error:
				err instanceof Error ? `Could not repair JSON: ${err.message}` : 'Could not repair JSON'
		};
	}
}
