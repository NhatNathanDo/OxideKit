import { dump, load } from 'js-yaml';
import { checkInputSize, type ToolResult } from '../types';

export interface YamlOptions {
	indent: 2 | 4;
}

export function jsonToYaml(
	input: string,
	options: YamlOptions = { indent: 2 }
): ToolResult<string> {
	if (!input.trim()) return { ok: true, value: '' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	try {
		const parsed: unknown = JSON.parse(input);
		const output = dump(parsed, {
			indent: options.indent,
			noRefs: true,
			lineWidth: -1
		});
		return { ok: true, value: output };
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : 'Invalid JSON input'
		};
	}
}

export function yamlToJson(
	input: string,
	options: YamlOptions = { indent: 2 }
): ToolResult<string> {
	if (!input.trim()) return { ok: true, value: '' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	try {
		// js-yaml load uses JSON/DEFAULT safe schema (no arbitrary JS code execution)
		const parsed = load(input);
		const output = JSON.stringify(parsed ?? null, null, options.indent);
		return { ok: true, value: output };
	} catch (err) {
		const yamlErr = err as { message?: string; mark?: { line?: number; column?: number } };
		return {
			ok: false,
			error: yamlErr.message || 'Invalid YAML syntax',
			line: yamlErr.mark?.line !== undefined ? yamlErr.mark.line + 1 : undefined,
			column: yamlErr.mark?.column !== undefined ? yamlErr.mark.column + 1 : undefined
		};
	}
}
