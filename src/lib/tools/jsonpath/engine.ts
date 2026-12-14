import { checkInputSize, type ToolResult } from '../types';

export interface JsonPathMatch {
	path: string;
	value: unknown;
}

export interface JsonPathOutput {
	matches: JsonPathMatch[];
	count: number;
	formattedValues: string;
}

type Segment =
	| { type: 'child'; key: string }
	| { type: 'wildcard' }
	| { type: 'recursive'; key: string | null }
	| { type: 'index'; index: number }
	| { type: 'indices'; indices: number[] }
	| { type: 'slice'; start?: number; end?: number; step: number }
	| { type: 'filter'; expr: string };

interface NodeEntry {
	path: string;
	value: unknown;
}

function formatPathSegment(parent: string, key: string | number): string {
	if (typeof key === 'number') return `${parent}[${key}]`;
	if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key)) return `${parent}.${key}`;
	return `${parent}[${JSON.stringify(key)}]`;
}

function parseSegments(expr: string): ToolResult<Segment[]> {
	const raw = expr.trim();
	if (!raw) return { ok: false, error: 'Enter a JSONPath expression starting with $.' };
	if (!raw.startsWith('$')) {
		return { ok: false, error: 'JSONPath expression must start with "$".' };
	}

	const segments: Segment[] = [];
	let i = 1;

	while (i < raw.length) {
		const ch = raw[i];

		if (ch === '.') {
			if (raw[i + 1] === '.') {
				// Recursive descent ..
				i += 2;
				if (raw[i] === '*') {
					segments.push({ type: 'recursive', key: null });
					i++;
				} else if (raw[i] === '[') {
					segments.push({ type: 'recursive', key: null });
				} else {
					const start = i;
					while (i < raw.length && !'.['.includes(raw[i])) i++;
					const key = raw.slice(start, i);
					if (!key)
						return { ok: false, error: `Expected property name after ".." at position ${start}.` };
					segments.push({ type: 'recursive', key });
				}
			} else {
				i++;
				if (raw[i] === '*') {
					segments.push({ type: 'wildcard' });
					i++;
				} else {
					const start = i;
					while (i < raw.length && !'.['.includes(raw[i])) i++;
					const key = raw.slice(start, i);
					if (!key)
						return { ok: false, error: `Expected property name after "." at position ${start}.` };
					segments.push({ type: 'child', key });
				}
			}
			continue;
		}

		if (ch === '[') {
			// Find matching closing bracket respecting quotes & nested parens
			let depth = 0;
			let quote: string | null = null;
			let closeIdx = -1;
			for (let j = i; j < raw.length; j++) {
				const c = raw[j];
				if (quote) {
					if (c === '\\') {
						j++;
					} else if (c === quote) {
						quote = null;
					}
				} else if (c === '"' || c === "'") {
					quote = c;
				} else if (c === '[') {
					depth++;
				} else if (c === ']') {
					depth--;
					if (depth === 0) {
						closeIdx = j;
						break;
					}
				}
			}

			if (closeIdx === -1) {
				return { ok: false, error: `Unclosed "[" at position ${i}.` };
			}

			const inner = raw.slice(i + 1, closeIdx).trim();
			i = closeIdx + 1;

			if (inner === '*') {
				segments.push({ type: 'wildcard' });
			} else if (inner.startsWith('?')) {
				let filterBody = inner.slice(1).trim();
				if (filterBody.startsWith('(') && filterBody.endsWith(')')) {
					filterBody = filterBody.slice(1, -1).trim();
				}
				if (!filterBody) return { ok: false, error: 'Empty filter predicate "[?()]".' };
				segments.push({ type: 'filter', expr: filterBody });
			} else if (
				(inner.startsWith("'") && inner.endsWith("'")) ||
				(inner.startsWith('"') && inner.endsWith('"'))
			) {
				segments.push({ type: 'child', key: inner.slice(1, -1) });
			} else if (inner.includes(':')) {
				const parts = inner.split(':').map((p) => p.trim());
				if (parts.length > 3) return { ok: false, error: `Invalid array slice "[${inner}]".` };
				const start = parts[0] === '' ? undefined : Number(parts[0]);
				const end = parts[1] === '' ? undefined : Number(parts[1]);
				const step = parts[2] === '' || parts[2] === undefined ? 1 : Number(parts[2]);
				if (
					(start !== undefined && !Number.isInteger(start)) ||
					(end !== undefined && !Number.isInteger(end)) ||
					!Number.isInteger(step) ||
					step === 0
				) {
					return { ok: false, error: `Invalid slice numbers in "[${inner}]".` };
				}
				segments.push({ type: 'slice', start, end, step });
			} else if (inner.includes(',')) {
				const parts = inner.split(',').map((p) => p.trim());
				const indices = parts.map((p) => Number(p));
				if (indices.some((n) => !Number.isInteger(n))) {
					return { ok: false, error: `Invalid index list "[${inner}]".` };
				}
				segments.push({ type: 'indices', indices });
			} else if (/^-?\d+$/.test(inner)) {
				segments.push({ type: 'index', index: Number(inner) });
			} else {
				return { ok: false, error: `Unsupported bracket selector "[${inner}]".` };
			}
			continue;
		}

		return { ok: false, error: `Unexpected character "${ch}" at position ${i}.` };
	}

	return { ok: true, value: segments };
}

function resolveRelativePath(item: unknown, pathExpr: string): unknown {
	const trimmed = pathExpr.trim();
	if (trimmed === '@') return item;
	if (!trimmed.startsWith('@.')) return undefined;
	const parts = trimmed.slice(2).split('.');
	let current: unknown = item;
	for (const part of parts) {
		if (current === null || typeof current !== 'object' || Array.isArray(current)) {
			return undefined;
		}
		current = (current as Record<string, unknown>)[part];
	}
	return current;
}

function parseFilterLiteral(token: string, item: unknown): unknown {
	const t = token.trim();
	if (t.startsWith('@')) return resolveRelativePath(item, t);
	if ((t.startsWith("'") && t.endsWith("'")) || (t.startsWith('"') && t.endsWith('"'))) {
		return t.slice(1, -1);
	}
	if (t === 'true') return true;
	if (t === 'false') return false;
	if (t === 'null') return null;
	if (/^-?\d+(?:\.\d+)?$/.test(t)) return Number(t);
	return t;
}

function evaluateAtomicClause(clause: string, item: unknown): boolean {
	const trimmed = clause.trim();
	const cmpMatch = trimmed.match(/^(.+?)\s*(===|!==|==|!=|<=|>=|<|>)\s*(.+)$/);
	if (cmpMatch) {
		const left = parseFilterLiteral(cmpMatch[1], item);
		const op = cmpMatch[2];
		const right = parseFilterLiteral(cmpMatch[3], item);
		switch (op) {
			case '==':
			case '===':
				return left === right;
			case '!=':
			case '!==':
				return left !== right;
			case '<':
				return typeof left === 'number' && typeof right === 'number' && left < right;
			case '<=':
				return typeof left === 'number' && typeof right === 'number' && left <= right;
			case '>':
				return typeof left === 'number' && typeof right === 'number' && left > right;
			case '>=':
				return typeof left === 'number' && typeof right === 'number' && left >= right;
			default:
				return false;
		}
	}

	// Negated existence: !@.field
	if (trimmed.startsWith('!')) {
		return !parseFilterLiteral(trimmed.slice(1), item);
	}

	// Existence / truthiness: @.field
	const val = parseFilterLiteral(trimmed, item);
	return val !== undefined && val !== null && val !== false;
}

function evaluateFilterExpr(expr: string, item: unknown): boolean {
	const orParts = expr.split(/\s*\|\|\s*/);
	return orParts.some((orPart) => {
		const andParts = orPart.split(/\s*&&\s*/);
		return andParts.every((clause) => evaluateAtomicClause(clause, item));
	});
}

function collectRecursive(node: NodeEntry, key: string | null, out: NodeEntry[]): void {
	const val = node.value;
	if (val === null || typeof val !== 'object') return;

	if (Array.isArray(val)) {
		for (let i = 0; i < val.length; i++) {
			const child: NodeEntry = { path: formatPathSegment(node.path, i), value: val[i] };
			if (key === null) out.push(child);
			collectRecursive(child, key, out);
		}
	} else {
		for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
			const child: NodeEntry = { path: formatPathSegment(node.path, k), value: v };
			if (key === null || k === key) out.push(child);
			collectRecursive(child, key, out);
		}
	}
}

export function evaluateJsonPath(
	jsonInput: string,
	expression: string
): ToolResult<JsonPathOutput> {
	const sizeCheck = checkInputSize(jsonInput);
	if (!sizeCheck.ok) return sizeCheck;

	const trimmedJson = jsonInput.trim();
	if (!trimmedJson) {
		return { ok: true, value: { matches: [], count: 0, formattedValues: '[]' } };
	}

	let data: unknown;
	try {
		data = JSON.parse(trimmedJson);
	} catch (err) {
		return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON input.' };
	}

	const parsed = parseSegments(expression);
	if (!parsed.ok) return parsed;

	let current: NodeEntry[] = [{ path: '$', value: data }];

	for (const seg of parsed.value) {
		const next: NodeEntry[] = [];

		for (const node of current) {
			const val = node.value;

			if (seg.type === 'child') {
				if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
					const obj = val as Record<string, unknown>;
					if (Object.prototype.hasOwnProperty.call(obj, seg.key)) {
						next.push({ path: formatPathSegment(node.path, seg.key), value: obj[seg.key] });
					}
				}
			} else if (seg.type === 'wildcard') {
				if (Array.isArray(val)) {
					val.forEach((v, idx) => next.push({ path: formatPathSegment(node.path, idx), value: v }));
				} else if (val !== null && typeof val === 'object') {
					for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
						next.push({ path: formatPathSegment(node.path, k), value: v });
					}
				}
			} else if (seg.type === 'recursive') {
				collectRecursive(node, seg.key, next);
			} else if (seg.type === 'index') {
				if (Array.isArray(val)) {
					const idx = seg.index < 0 ? val.length + seg.index : seg.index;
					if (idx >= 0 && idx < val.length) {
						next.push({ path: formatPathSegment(node.path, idx), value: val[idx] });
					}
				}
			} else if (seg.type === 'indices') {
				if (Array.isArray(val)) {
					for (const rawIdx of seg.indices) {
						const idx = rawIdx < 0 ? val.length + rawIdx : rawIdx;
						if (idx >= 0 && idx < val.length) {
							next.push({ path: formatPathSegment(node.path, idx), value: val[idx] });
						}
					}
				}
			} else if (seg.type === 'slice') {
				if (Array.isArray(val)) {
					const len = val.length;
					const step = seg.step;
					const norm = (n: number) => (n < 0 ? Math.max(0, len + n) : Math.min(len, n));
					if (step > 0) {
						const start = seg.start === undefined ? 0 : norm(seg.start);
						const end = seg.end === undefined ? len : norm(seg.end);
						for (let idx = start; idx < end; idx += step) {
							next.push({ path: formatPathSegment(node.path, idx), value: val[idx] });
						}
					} else {
						const start =
							seg.start === undefined
								? len - 1
								: Math.min(len - 1, seg.start < 0 ? len + seg.start : seg.start);
						const end =
							seg.end === undefined ? -1 : Math.max(-1, seg.end < 0 ? len + seg.end : seg.end);
						for (let idx = start; idx > end; idx += step) {
							next.push({ path: formatPathSegment(node.path, idx), value: val[idx] });
						}
					}
				}
			} else if (seg.type === 'filter') {
				if (Array.isArray(val)) {
					val.forEach((item, idx) => {
						if (evaluateFilterExpr(seg.expr, item)) {
							next.push({ path: formatPathSegment(node.path, idx), value: item });
						}
					});
				} else if (val !== null && typeof val === 'object') {
					for (const [k, item] of Object.entries(val as Record<string, unknown>)) {
						if (evaluateFilterExpr(seg.expr, item)) {
							next.push({ path: formatPathSegment(node.path, k), value: item });
						}
					}
				}
			}
		}

		current = next;
	}

	const values = current.map((m) => m.value);
	return {
		ok: true,
		value: {
			matches: current,
			count: current.length,
			formattedValues: JSON.stringify(values, null, 2)
		}
	};
}
