import { checkInputSize, type ToolResult } from '../types';

export interface JsonTreeNode {
	key: string;
	path: string;
	type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
	value?: string | number | boolean | null;
	children?: JsonTreeNode[];
	childCount?: number;
}

function formatSegment(parentPath: string, key: string, isIndex: boolean): string {
	if (isIndex) return `${parentPath}[${key}]`;
	if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)) return `${parentPath}.${key}`;
	return `${parentPath}[${JSON.stringify(key)}]`;
}

function buildNode(value: unknown, key: string, path: string, depth = 0): JsonTreeNode {
	if (value === null) return { key, path, type: 'null', value: null };
	if (Array.isArray(value)) {
		const children =
			depth < 30
				? value.map((v, i) =>
						buildNode(v, String(i), formatSegment(path, String(i), true), depth + 1)
					)
				: [];
		return { key, path, type: 'array', children, childCount: value.length };
	}
	if (typeof value === 'object') {
		const entries = Object.entries(value as Record<string, unknown>);
		const children =
			depth < 30
				? entries.map(([k, v]) => buildNode(v, k, formatSegment(path, k, false), depth + 1))
				: [];
		return { key, path, type: 'object', children, childCount: entries.length };
	}
	if (typeof value === 'string') return { key, path, type: 'string', value };
	if (typeof value === 'number') return { key, path, type: 'number', value };
	return { key, path, type: 'boolean', value: Boolean(value) };
}

export function parseJsonTree(input: string): ToolResult<JsonTreeNode> {
	if (!input.trim()) return { ok: false, error: 'Paste JSON to inspect as a tree.' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	try {
		const parsed: unknown = JSON.parse(input);
		return { ok: true, value: buildNode(parsed, '$', '$') };
	} catch (err) {
		return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON' };
	}
}
