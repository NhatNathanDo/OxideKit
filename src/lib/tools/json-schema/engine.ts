import type { ToolResult } from '../types';

export interface JsonSchemaOptions {
	title: string;
	requireAll: boolean;
	allowAdditional: boolean;
	detectFormats: boolean;
}

function detectStringFormat(val: string): string | undefined {
	if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(val)) {
		return 'uuid';
	}
	if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(val)) {
		return 'date-time';
	}
	if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
		return 'date';
	}
	if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
		return 'email';
	}
	if (/^https?:\/\/[^\s]+$/i.test(val)) {
		return 'uri';
	}
	if (/^(\d{1,3}\.){3}\d{1,3}$/.test(val) && val.split('.').every((n) => Number(n) <= 255)) {
		return 'ipv4';
	}
	return undefined;
}

function inferSchema(value: unknown, opts: JsonSchemaOptions): Record<string, unknown> {
	if (value === null) return { type: 'null' };
	if (typeof value === 'boolean') return { type: 'boolean' };
	if (typeof value === 'number') {
		return { type: Number.isInteger(value) ? 'integer' : 'number' };
	}
	if (typeof value === 'string') {
		const schema: Record<string, unknown> = { type: 'string' };
		if (opts.detectFormats) {
			const fmt = detectStringFormat(value);
			if (fmt) schema.format = fmt;
		}
		return schema;
	}
	if (Array.isArray(value)) {
		if (value.length === 0) return { type: 'array', items: {} };
		const itemSchemas = value.map((v) => inferSchema(v, opts));
		const unique = new Map<string, Record<string, unknown>>();
		for (const s of itemSchemas) {
			unique.set(JSON.stringify(s), s);
		}
		const distinct = Array.from(unique.values());
		return {
			type: 'array',
			items: distinct.length === 1 ? distinct[0] : { anyOf: distinct }
		};
	}
	if (typeof value === 'object') {
		const entries = Object.entries(value as Record<string, unknown>);
		const properties: Record<string, unknown> = {};
		const required: string[] = [];
		for (const [k, v] of entries) {
			properties[k] = inferSchema(v, opts);
			if (opts.requireAll && v !== null && v !== undefined) {
				required.push(k);
			}
		}
		const objSchema: Record<string, unknown> = {
			type: 'object',
			properties
		};
		if (required.length > 0) objSchema.required = required;
		if (!opts.allowAdditional) objSchema.additionalProperties = false;
		return objSchema;
	}
	return {};
}

export function generateJsonSchema(
	input: string,
	options: Partial<JsonSchemaOptions> = {}
): ToolResult<string> {
	const trimmed = input.trim();
	if (!trimmed) return { ok: true, value: '' };

	let parsed: unknown;
	try {
		parsed = JSON.parse(trimmed);
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : 'Invalid JSON input.'
		};
	}

	const opts: JsonSchemaOptions = {
		title: options.title?.trim() || 'Root',
		requireAll: options.requireAll ?? true,
		allowAdditional: options.allowAdditional ?? false,
		detectFormats: options.detectFormats ?? true
	};

	const root = {
		$schema: 'https://json-schema.org/draft/2020-12/schema',
		title: opts.title,
		...inferSchema(parsed, opts)
	};

	return { ok: true, value: JSON.stringify(root, null, 2) };
}
