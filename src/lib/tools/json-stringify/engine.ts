import { checkInputSize, type ToolResult } from '../types';

export interface UnescapeOptions {
	deepUnstringify?: boolean;
	prettyJson?: boolean;
}

function isJsonContainerText(text: string): boolean {
	const t = text.trim();
	return (t.startsWith('{') && t.endsWith('}')) || (t.startsWith('[') && t.endsWith(']'));
}

function deepUnstringifyValue(value: unknown): unknown {
	if (typeof value === 'string') {
		const t = value.trim();
		if (isJsonContainerText(t)) {
			try {
				const inner: unknown = JSON.parse(t);
				return deepUnstringifyValue(inner);
			} catch {
				return value;
			}
		}
		return value;
	}
	if (Array.isArray(value)) {
		return value.map(deepUnstringifyValue);
	}
	if (value !== null && typeof value === 'object') {
		const out: Record<string, unknown> = {};
		for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
			out[k] = deepUnstringifyValue(v);
		}
		return out;
	}
	return value;
}

function formatJsonIfValid(text: string, deep: boolean, pretty: boolean): string {
	if (!deep && !pretty) return text;
	if (!isJsonContainerText(text)) return text;
	try {
		const parsed: unknown = JSON.parse(text);
		const finalVal = deep ? deepUnstringifyValue(parsed) : parsed;
		return JSON.stringify(finalVal, null, pretty ? 2 : undefined);
	} catch {
		return text;
	}
}

export function stringifyEscape(input: string, wrapQuotes = true): ToolResult<string> {
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;
	if (!input) return { ok: true, value: '' };

	const stringified = JSON.stringify(input);
	return {
		ok: true,
		value: wrapQuotes ? stringified : stringified.slice(1, -1)
	};
}

export function parseUnescape(input: string, options: UnescapeOptions = {}): ToolResult<string> {
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;
	if (!input) return { ok: true, value: '' };

	const deep = options.deepUnstringify ?? true;
	const pretty = options.prettyJson ?? false;
	const trimmed = input.trim();

	try {
		// 1. If input is already a JSON object/array (e.g. {"content": "{\"a\":1}"}),
		//    parse it and recursively unstringify nested JSON string fields.
		if (isJsonContainerText(trimmed)) {
			try {
				const parsed: unknown = JSON.parse(trimmed);
				const finalVal = deep ? deepUnstringifyValue(parsed) : parsed;
				return {
					ok: true,
					value: JSON.stringify(finalVal, null, pretty ? 2 : undefined)
				};
			} catch {
				// Not valid JSON directly (e.g. raw escaped {\"a\":1}); fall through to unescape
			}
		}

		// 2. If wrapped in double quotes, parse directly as a JSON string literal
		if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
			const parsed: unknown = JSON.parse(trimmed);
			if (typeof parsed === 'string') {
				return { ok: true, value: formatJsonIfValid(parsed, deep, pretty) };
			}
			const finalVal = deep ? deepUnstringifyValue(parsed) : parsed;
			return { ok: true, value: JSON.stringify(finalVal, null, pretty ? 2 : undefined) };
		}

		// 3. Otherwise wrap in quotes to unescape raw escaped sequences (\n, \t, \", \/, \\)
		const unescaped: unknown = JSON.parse(`"${input}"`);
		if (typeof unescaped === 'string') {
			return { ok: true, value: formatJsonIfValid(unescaped, deep, pretty) };
		}
		return { ok: true, value: JSON.stringify(unescaped, null, pretty ? 2 : undefined) };
	} catch (err) {
		return {
			ok: false,
			error:
				err instanceof Error
					? `Invalid escaped string: ${err.message}`
					: 'Invalid escaped string literal'
		};
	}
}
