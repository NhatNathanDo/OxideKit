import type { ToolResult } from '../types';

export interface ContrastResult {
	ratio: number;
	ratioText: string;
	fgHex: string;
	bgHex: string;
	aaNormal: boolean;
	aaLarge: boolean;
	aaaNormal: boolean;
	aaaLarge: boolean;
	grade: 'AAA' | 'AA' | 'AA Large' | 'Fail';
}

function parseHexColor(input: string): [number, number, number] | null {
	const clean = input.trim().replace(/^#/, '');
	if (/^[0-9a-f]{3}$/i.test(clean)) {
		return [
			parseInt(clean[0] + clean[0], 16),
			parseInt(clean[1] + clean[1], 16),
			parseInt(clean[2] + clean[2], 16)
		];
	}
	if (/^[0-9a-f]{6}$/i.test(clean)) {
		return [
			parseInt(clean.slice(0, 2), 16),
			parseInt(clean.slice(2, 4), 16),
			parseInt(clean.slice(4, 6), 16)
		];
	}
	return null;
}

function normalizeHex(rgb: [number, number, number]): string {
	return (
		'#' +
		rgb
			.map((c) => c.toString(16).padStart(2, '0'))
			.join('')
			.toUpperCase()
	);
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
	const [rs, gs, bs] = [r, g, b].map((c) => {
		const s = c / 255;
		return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function checkContrast(fg: string, bg: string): ToolResult<ContrastResult> {
	const fgRgb = parseHexColor(fg);
	if (!fgRgb) return { ok: false, error: 'Invalid foreground HEX color (use #RGB or #RRGGBB).' };
	const bgRgb = parseHexColor(bg);
	if (!bgRgb) return { ok: false, error: 'Invalid background HEX color (use #RGB or #RRGGBB).' };

	const l1 = relativeLuminance(fgRgb);
	const l2 = relativeLuminance(bgRgb);
	const lighter = Math.max(l1, l2);
	const darker = Math.min(l1, l2);
	const ratio = (lighter + 0.05) / (darker + 0.05);
	const rounded = Math.round(ratio * 100) / 100;

	const aaNormal = ratio >= 4.5;
	const aaLarge = ratio >= 3.0;
	const aaaNormal = ratio >= 7.0;
	const aaaLarge = ratio >= 4.5;

	const grade: ContrastResult['grade'] = aaaNormal
		? 'AAA'
		: aaNormal
			? 'AA'
			: aaLarge
				? 'AA Large'
				: 'Fail';

	return {
		ok: true,
		value: {
			ratio: rounded,
			ratioText: `${rounded.toFixed(2)}:1`,
			fgHex: normalizeHex(fgRgb),
			bgHex: normalizeHex(bgRgb),
			aaNormal,
			aaLarge,
			aaaNormal,
			aaaLarge,
			grade
		}
	};
}
