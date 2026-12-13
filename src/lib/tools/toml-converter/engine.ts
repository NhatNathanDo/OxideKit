import { parse as parseToml, stringify as stringifyToml } from 'smol-toml';
import { dump as dumpYaml, load as loadYaml } from 'js-yaml';
import type { ToolResult } from '../types';

export type ConfigFormat = 'toml' | 'json' | 'yaml';

export function convertConfigFormat(
	input: string,
	from: ConfigFormat,
	to: ConfigFormat,
	indent = 2
): ToolResult<string> {
	const trimmed = input.trim();
	if (!trimmed) return { ok: true, value: '' };

	let parsed: unknown;
	try {
		if (from === 'toml') {
			parsed = parseToml(trimmed);
		} else if (from === 'json') {
			parsed = JSON.parse(trimmed);
		} else {
			parsed = loadYaml(trimmed);
		}
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : `Invalid ${from.toUpperCase()} input.`
		};
	}

	try {
		if (to === 'json') {
			return { ok: true, value: JSON.stringify(parsed, null, indent) };
		}
		if (to === 'yaml') {
			return {
				ok: true,
				value: dumpYaml(parsed, { indent, noRefs: true, lineWidth: -1 }).trimEnd()
			};
		}
		// TOML root must be a plain object
		if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
			return {
				ok: false,
				error: 'TOML requires a key-value table (JSON object) at the root level.'
			};
		}
		return {
			ok: true,
			value: stringifyToml(parsed).trimEnd()
		};
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : `Failed to serialize to ${to.toUpperCase()}.`
		};
	}
}
