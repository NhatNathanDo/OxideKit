import { checkInputSize, type ToolResult } from '../types';

export interface JsonToTsOptions {
	rootName: string;
	exportTypes: boolean;
}

function toPascalCase(raw: string): string {
	const cleaned = raw
		.replace(/[^a-zA-Z0-9]+/g, ' ')
		.trim()
		.split(/\s+/)
		.filter(Boolean)
		.map((w) => w.charAt(0).toUpperCase() + w.slice(1))
		.join('');
	if (!cleaned) return 'Item';
	return /^\d/.test(cleaned) ? `T${cleaned}` : cleaned;
}

function formatKey(key: string): string {
	return /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : JSON.stringify(key);
}

export function jsonToTypeScript(
	input: string,
	options: JsonToTsOptions = { rootName: 'Root', exportTypes: true }
): ToolResult<string> {
	if (!input.trim()) return { ok: true, value: '' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	let parsed: unknown;
	try {
		parsed = JSON.parse(input);
	} catch (err) {
		return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON' };
	}

	const interfaces = new Map<string, string>();
	const usedNames = new Set<string>();
	const exportKw = options.exportTypes ? 'export ' : '';

	function uniqueName(base: string): string {
		let candidate = toPascalCase(base);
		if (!usedNames.has(candidate)) {
			usedNames.add(candidate);
			return candidate;
		}
		let i = 2;
		while (usedNames.has(`${candidate}${i}`)) i++;
		candidate = `${candidate}${i}`;
		usedNames.add(candidate);
		return candidate;
	}

	function inferType(value: unknown, nameHint: string): string {
		if (value === null) return 'null';
		if (Array.isArray(value)) {
			if (value.length === 0) return 'unknown[]';
			const elemTypes = new Set<string>();
			const objectItems = value.filter(
				(item): item is Record<string, unknown> =>
					item !== null && typeof item === 'object' && !Array.isArray(item)
			);
			if (objectItems.length === value.length) {
				const merged: Record<string, unknown[]> = {};
				for (const obj of objectItems) {
					for (const [k, v] of Object.entries(obj)) {
						if (!merged[k]) merged[k] = [];
						merged[k].push(v);
					}
				}
				const ifaceName = uniqueName(
					nameHint.endsWith('s') ? nameHint.slice(0, -1) : `${nameHint}Item`
				);
				const lines: string[] = [];
				for (const [k, vals] of Object.entries(merged)) {
					const optional = vals.length < objectItems.length ? '?' : '';
					const propTypes = Array.from(new Set(vals.map((v) => inferType(v, k)))).join(' | ');
					lines.push(`  ${formatKey(k)}${optional}: ${propTypes};`);
				}
				interfaces.set(ifaceName, `${exportKw}interface ${ifaceName} {\n${lines.join('\n')}\n}`);
				return `${ifaceName}[]`;
			}
			for (const item of value) elemTypes.add(inferType(item, nameHint));
			const union = Array.from(elemTypes).join(' | ');
			return elemTypes.size > 1 ? `(${union})[]` : `${union}[]`;
		}
		if (typeof value === 'object') {
			const entries = Object.entries(value as Record<string, unknown>);
			const ifaceName = uniqueName(nameHint);
			if (entries.length === 0) {
				interfaces.set(ifaceName, `${exportKw}type ${ifaceName} = Record<string, unknown>;`);
				return ifaceName;
			}
			const lines = entries.map(([k, v]) => `  ${formatKey(k)}: ${inferType(v, k)};`);
			interfaces.set(ifaceName, `${exportKw}interface ${ifaceName} {\n${lines.join('\n')}\n}`);
			return ifaceName;
		}
		return typeof value;
	}

	const rootName = toPascalCase(options.rootName || 'Root');
	const rootType = inferType(parsed, rootName);

	const blocks = Array.from(interfaces.values());
	if (!interfaces.has(rootName)) {
		blocks.unshift(`${exportKw}type ${rootName} = ${rootType};`);
	}

	return { ok: true, value: blocks.join('\n\n') };
}
