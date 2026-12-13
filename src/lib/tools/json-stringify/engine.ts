import { checkInputSize, type ToolResult } from '../types';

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

export function parseUnescape(input: string): ToolResult<string> {
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;
	if (!input) return { ok: true, value: '' };

	const trimmed = input.trim();
	try {
		// If already wrapped in double quotes, parse directly as JSON string literal
		if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
			const parsed: unknown = JSON.parse(trimmed);
			if (typeof parsed === 'string') {
				return { ok: true, value: parsed };
			}
			return { ok: true, value: JSON.stringify(parsed, null, 2) };
		}

		// Otherwise wrap in quotes to unescape raw escaped sequences (\n, \t, \", \\)
		const unescaped: unknown = JSON.parse(`"${input}"`);
		return {
			ok: true,
			value: typeof unescaped === 'string' ? unescaped : JSON.stringify(unescaped)
		};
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
