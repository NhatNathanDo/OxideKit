import { checkInputSize, utf8ByteLength, type ToolResult } from '../types';

export type JsonIndent = '2' | '4' | 'tab';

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
