import { checkInputSize, type ToolResult } from '../types';

export type ModelLanguage = 'go' | 'rust' | 'python-pydantic' | 'python-dataclass';

function toPascalCase(name: string): string {
	const cleaned = name
		.replace(/[^a-zA-Z0-9]+/g, ' ')
		.trim()
		.split(/\s+/)
		.filter(Boolean)
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join('');
	if (!cleaned) return 'Root';
	return /^\d/.test(cleaned) ? `N${cleaned}` : cleaned;
}

function toSnakeCase(name: string): string {
	return (
		name
			.replace(/([a-z0-9])([A-Z])/g, '$1_$2')
			.replace(/[^a-zA-Z0-9]+/g, '_')
			.replace(/^_+|_+$/g, '')
			.toLowerCase() || 'field'
	);
}

export function jsonToModel(
	input: string,
	lang: ModelLanguage,
	rootName = 'Root'
): ToolResult<string> {
	if (!input.trim()) return { ok: false, error: 'Paste JSON to generate model code.' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	let parsed: unknown;
	try {
		parsed = JSON.parse(input);
	} catch (err) {
		return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON' };
	}

	const structs: string[] = [];
	const seen = new Set<string>();

	function uniqueName(base: string): string {
		let candidate = toPascalCase(base);
		if (!seen.has(candidate)) {
			seen.add(candidate);
			return candidate;
		}
		let n = 2;
		while (seen.has(`${candidate}${n}`)) n++;
		candidate = `${candidate}${n}`;
		seen.add(candidate);
		return candidate;
	}

	function inferType(val: unknown, hint: string): string {
		if (val === null) {
			if (lang === 'go') return 'any';
			if (lang === 'rust') return 'Option<serde_json::Value>';
			return 'Optional[Any]';
		}
		if (typeof val === 'string') {
			if (lang === 'go') return 'string';
			if (lang === 'rust') return 'String';
			return 'str';
		}
		if (typeof val === 'boolean') {
			if (lang === 'go') return 'bool';
			return 'bool';
		}
		if (typeof val === 'number') {
			const isInt = Number.isInteger(val);
			if (lang === 'go') return isInt ? 'int64' : 'float64';
			if (lang === 'rust') return isInt ? 'i64' : 'f64';
			return isInt ? 'int' : 'float';
		}
		if (Array.isArray(val)) {
			const itemType = val.length > 0 ? inferType(val[0], `${hint}Item`) : inferType(null, hint);
			if (lang === 'go') return `[]${itemType}`;
			if (lang === 'rust') return `Vec<${itemType}>`;
			return `list[${itemType}]`;
		}
		if (typeof val === 'object') {
			return emitObject(val as Record<string, unknown>, hint);
		}
		return 'any';
	}

	function emitObject(obj: Record<string, unknown>, nameHint: string): string {
		const structName = uniqueName(nameHint);
		const entries = Object.entries(obj);

		if (lang === 'go') {
			const lines = entries.map(([k, v]) => {
				const fieldName = toPascalCase(k);
				const t = inferType(v, k);
				return `\t${fieldName} ${t} \`json:"${k}"\``;
			});
			structs.push(`type ${structName} struct {\n${lines.join('\n')}\n}`);
		} else if (lang === 'rust') {
			const lines = entries.map(([k, v]) => {
				const snake = toSnakeCase(k);
				const t = inferType(v, k);
				const rename = snake !== k ? `\t#[serde(rename = "${k}")]\n` : '';
				return `${rename}\tpub ${snake}: ${t},`;
			});
			structs.push(
				`#[derive(Debug, Clone, Serialize, Deserialize)]\npub struct ${structName} {\n${lines.join('\n')}\n}`
			);
		} else if (lang === 'python-pydantic') {
			const lines =
				entries.length > 0
					? entries.map(([k, v]) => `\t${toSnakeCase(k)}: ${inferType(v, k)}`)
					: ['\tpass'];
			structs.push(`class ${structName}(BaseModel):\n${lines.join('\n')}`);
		} else {
			const lines =
				entries.length > 0
					? entries.map(([k, v]) => `\t${toSnakeCase(k)}: ${inferType(v, k)}`)
					: ['\tpass'];
			structs.push(`@dataclass\nclass ${structName}:\n${lines.join('\n')}`);
		}

		return structName;
	}

	const rootType = inferType(parsed, rootName || 'Root');

	const headerLines: string[] = [];
	if (lang === 'rust') {
		headerLines.push('use serde::{Deserialize, Serialize};');
	} else if (lang === 'python-pydantic') {
		headerLines.push('from typing import Any, Optional', 'from pydantic import BaseModel');
	} else if (lang === 'python-dataclass') {
		headerLines.push('from dataclasses import dataclass', 'from typing import Any, Optional');
	}

	if (structs.length === 0) {
		return { ok: true, value: `${headerLines.join('\n')}\n// Root type: ${rootType}`.trim() };
	}

	// Put root struct first
	const ordered = [...structs].reverse();
	const body = ordered.join('\n\n');
	return {
		ok: true,
		value: headerLines.length > 0 ? `${headerLines.join('\n')}\n\n${body}` : body
	};
}
