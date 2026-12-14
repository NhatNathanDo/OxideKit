import { checkInputSize, type ToolResult } from '../types';

export interface JsonToZodOptions {
	rootName?: string;
	exportSchema?: boolean;
	includeType?: boolean;
	inferFormats?: boolean;
	strictObjects?: boolean;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_RE = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
const ISO_DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
const IDENTIFIER_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function sanitizeIdentifier(name: string): string {
	const cleaned = name.replace(/[^A-Za-z0-9_$]/g, '');
	if (!cleaned || /^\d/.test(cleaned)) return 'RootSchema';
	return cleaned;
}

function formatKey(key: string): string {
	return IDENTIFIER_RE.test(key) ? key : JSON.stringify(key);
}

function inferStringSchema(value: string, inferFormats: boolean): string {
	if (!inferFormats) return 'z.string()';
	if (UUID_RE.test(value)) return 'z.string().uuid()';
	if (EMAIL_RE.test(value)) return 'z.string().email()';
	if (URL_RE.test(value)) return 'z.string().url()';
	if (ISO_DATETIME_RE.test(value)) return 'z.string().datetime()';
	return 'z.string()';
}

function mergeArrayObjects(
	items: Record<string, unknown>[],
	indent: number,
	opts: Required<JsonToZodOptions>
): string {
	const allKeys = new Set<string>();
	for (const item of items) {
		for (const key of Object.keys(item)) {
			allKeys.add(key);
		}
	}

	if (allKeys.size === 0) {
		return opts.strictObjects ? 'z.object({}).strict()' : 'z.object({})';
	}

	const pad = '  '.repeat(indent + 1);
	const closePad = '  '.repeat(indent);
	const lines: string[] = [];

	for (const key of allKeys) {
		const presentValues: unknown[] = [];
		let missingCount = 0;
		for (const item of items) {
			if (Object.prototype.hasOwnProperty.call(item, key)) {
				presentValues.push(item[key]);
			} else {
				missingCount++;
			}
		}

		let fieldSchema = inferUnion(presentValues, indent + 1, opts);
		if (missingCount > 0) {
			fieldSchema = `${fieldSchema}.optional()`;
		}
		lines.push(`${pad}${formatKey(key)}: ${fieldSchema},`);
	}

	const suffix = opts.strictObjects ? '.strict()' : '';
	return `z.object({\n${lines.join('\n')}\n${closePad}})${suffix}`;
}

function inferUnion(values: unknown[], indent: number, opts: Required<JsonToZodOptions>): string {
	if (values.length === 0) return 'z.unknown()';

	const hasNull = values.some((v) => v === null);
	const nonNull = values.filter((v) => v !== null);

	if (nonNull.length === 0) return 'z.null()';

	const allPlainObjects = nonNull.every(
		(v) => typeof v === 'object' && v !== null && !Array.isArray(v)
	);
	let schema: string;

	if (allPlainObjects) {
		schema = mergeArrayObjects(nonNull as Record<string, unknown>[], indent, opts);
	} else {
		const uniqueSchemas = Array.from(new Set(nonNull.map((v) => inferValue(v, indent, opts))));
		schema =
			uniqueSchemas.length === 1 ? uniqueSchemas[0] : `z.union([${uniqueSchemas.join(', ')}])`;
	}

	return hasNull ? `${schema}.nullable()` : schema;
}

function inferValue(value: unknown, indent: number, opts: Required<JsonToZodOptions>): string {
	if (value === null) return 'z.null()';
	if (typeof value === 'string') return inferStringSchema(value, opts.inferFormats);
	if (typeof value === 'number') {
		return Number.isInteger(value) ? 'z.number().int()' : 'z.number()';
	}
	if (typeof value === 'boolean') return 'z.boolean()';

	if (Array.isArray(value)) {
		if (value.length === 0) return 'z.array(z.unknown())';
		return `z.array(${inferUnion(value, indent, opts)})`;
	}

	if (typeof value === 'object') {
		const entries = Object.entries(value as Record<string, unknown>);
		if (entries.length === 0) {
			return opts.strictObjects ? 'z.object({}).strict()' : 'z.object({})';
		}
		const pad = '  '.repeat(indent + 1);
		const closePad = '  '.repeat(indent);
		const lines = entries.map(
			([k, v]) => `${pad}${formatKey(k)}: ${inferValue(v, indent + 1, opts)},`
		);
		const suffix = opts.strictObjects ? '.strict()' : '';
		return `z.object({\n${lines.join('\n')}\n${closePad}})${suffix}`;
	}

	return 'z.unknown()';
}

export function jsonToZod(input: string, options: JsonToZodOptions = {}): ToolResult<string> {
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	const trimmed = input.trim();
	if (!trimmed) return { ok: true, value: '' };

	let parsed: unknown;
	try {
		parsed = JSON.parse(trimmed);
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : 'Invalid JSON syntax.'
		};
	}

	const opts: Required<JsonToZodOptions> = {
		rootName: sanitizeIdentifier(options.rootName ?? 'ApiResponseSchema'),
		exportSchema: options.exportSchema ?? true,
		includeType: options.includeType ?? true,
		inferFormats: options.inferFormats ?? true,
		strictObjects: options.strictObjects ?? false
	};

	const schemaExpr = inferValue(parsed, 0, opts);
	const exportKw = opts.exportSchema ? 'export ' : '';
	const lines: string[] = [
		"import { z } from 'zod';",
		'',
		`${exportKw}const ${opts.rootName} = ${schemaExpr};`
	];

	if (opts.includeType) {
		const typeName = opts.rootName.endsWith('Schema')
			? opts.rootName.slice(0, -6) || 'RootType'
			: `${opts.rootName}Type`;
		lines.push('', `${exportKw}type ${typeName} = z.infer<typeof ${opts.rootName}>;`);
	}

	return { ok: true, value: lines.join('\n') };
}
