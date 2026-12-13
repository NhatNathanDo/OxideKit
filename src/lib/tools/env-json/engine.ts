import { checkInputSize, type ToolResult } from '../types';

export function envToJson(input: string): ToolResult<string> {
	if (!input.trim()) return { ok: true, value: '' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	const obj: Record<string, string> = {};
	for (const rawLine of input.split(/\r?\n/)) {
		const line = rawLine.trim();
		if (!line || line.startsWith('#')) continue;
		const stripped = line.startsWith('export ') ? line.slice(7).trim() : line;
		const eqIdx = stripped.indexOf('=');
		if (eqIdx <= 0) continue;
		const key = stripped.slice(0, eqIdx).trim();
		let val = stripped.slice(eqIdx + 1).trim();
		if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
			const quote = val[0];
			val = val.slice(1, -1);
			if (quote === '"') {
				val = val.replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
			}
		}
		obj[key] = val;
	}
	return { ok: true, value: JSON.stringify(obj, null, 2) };
}

export function jsonToEnv(input: string): ToolResult<string> {
	if (!input.trim()) return { ok: true, value: '' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	try {
		const parsed: unknown = JSON.parse(input);
		if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
			return { ok: false, error: 'Expected a flat JSON object (key-value map).' };
		}
		const lines: string[] = [];
		for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
			const str =
				v === null || v === undefined
					? ''
					: typeof v === 'object'
						? JSON.stringify(v)
						: typeof v === 'string'
							? v
							: typeof v === 'number' || typeof v === 'boolean'
								? String(v)
								: '';
			const needsQuotes = /[\s#"'\n=]/.test(str);
			const formatted = needsQuotes
				? `"${str.replaceAll('\\', '\\\\').replaceAll('"', '\\"').replaceAll('\n', '\\n')}"`
				: str;
			lines.push(`${k}=${formatted}`);
		}
		return { ok: true, value: lines.join('\n') };
	} catch (err) {
		return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON' };
	}
}
