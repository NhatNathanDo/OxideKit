import { checkInputSize, type ToolResult } from '../types';

export type UrlEncodeMode = 'component' | 'full-uri';

export interface UrlEncodeOptions {
	mode: UrlEncodeMode;
	plusForSpace: boolean;
}

export function encodeUrl(
	input: string,
	options: UrlEncodeOptions = { mode: 'component', plusForSpace: false }
): ToolResult<string> {
	if (!input) return { ok: true, value: '' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	try {
		let encoded = options.mode === 'component' ? encodeURIComponent(input) : encodeURI(input);
		if (options.plusForSpace) {
			encoded = encoded.replaceAll('%20', '+');
		}
		return { ok: true, value: encoded };
	} catch (err) {
		return { ok: false, error: err instanceof Error ? err.message : 'Failed to encode URL' };
	}
}

export function decodeUrl(
	input: string,
	options: UrlEncodeOptions = { mode: 'component', plusForSpace: false }
): ToolResult<string> {
	if (!input) return { ok: true, value: '' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	try {
		const prepared = options.plusForSpace ? input.replaceAll('+', '%20') : input;
		const decoded =
			options.mode === 'component' ? decodeURIComponent(prepared) : decodeURI(prepared);
		return { ok: true, value: decoded };
	} catch {
		return {
			ok: false,
			error: 'Malformed percent-encoding sequence (e.g., incomplete %XX escape).'
		};
	}
}
