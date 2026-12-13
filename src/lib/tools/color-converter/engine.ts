import type { ToolResult } from '../types';

export interface ColorResult {
	hex: string;
	rgb: string;
	hsl: string;
	r: number;
	g: number;
	b: number;
	contrastWhite: number;
	contrastBlack: number;
}

function clamp(v: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, v));
}

function relativeLuminance(r: number, g: number, b: number): number {
	const [rs, gs, bs] = [r, g, b].map((c) => {
		const s = c / 255;
		return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(l1: number, l2: number): number {
	const lighter = Math.max(l1, l2);
	const darker = Math.min(l1, l2);
	return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

function rgbToResult(r: number, g: number, b: number): ColorResult {
	const rr = Math.round(clamp(r, 0, 255));
	const gg = Math.round(clamp(g, 0, 255));
	const bb = Math.round(clamp(b, 0, 255));

	const hex =
		'#' +
		[rr, gg, bb]
			.map((n) => n.toString(16).padStart(2, '0'))
			.join('')
			.toLowerCase();

	const rn = rr / 255;
	const gn = gg / 255;
	const bn = bb / 255;
	const max = Math.max(rn, gn, bn);
	const min = Math.min(rn, gn, bn);
	const l = (max + min) / 2;
	let h = 0;
	let s = 0;
	if (max !== min) {
		const d = max - min;
		s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
		if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
		else if (max === gn) h = (bn - rn) / d + 2;
		else h = (rn - gn) / d + 4;
		h *= 60;
	}

	const lum = relativeLuminance(rr, gg, bb);
	return {
		hex,
		rgb: `rgb(${rr}, ${gg}, ${bb})`,
		hsl: `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`,
		r: rr,
		g: gg,
		b: bb,
		contrastWhite: contrastRatio(lum, 1),
		contrastBlack: contrastRatio(lum, 0)
	};
}

export function parseColor(input: string): ToolResult<ColorResult> {
	const s = input.trim();
	if (!s) return { ok: false, error: 'Enter a HEX, RGB, or HSL color.' };

	const hexMatch = s.match(/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
	if (hexMatch) {
		let raw = hexMatch[1];
		if (raw.length === 3) raw = raw[0] + raw[0] + raw[1] + raw[1] + raw[2] + raw[2];
		return {
			ok: true,
			value: rgbToResult(
				Number.parseInt(raw.slice(0, 2), 16),
				Number.parseInt(raw.slice(2, 4), 16),
				Number.parseInt(raw.slice(4, 6), 16)
			)
		};
	}

	const rgbMatch = s.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i);
	if (rgbMatch) {
		return {
			ok: true,
			value: rgbToResult(Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3]))
		};
	}

	const hslMatch = s.match(/^hsla?\(\s*(\d{1,3})\s*,\s*(\d{1,3})%\s*,\s*(\d{1,3})%/i);
	if (hslMatch) {
		const h = Number(hslMatch[1]) / 360;
		const sat = clamp(Number(hslMatch[2]), 0, 100) / 100;
		const lig = clamp(Number(hslMatch[3]), 0, 100) / 100;
		const hue2rgb = (p: number, q: number, t: number) => {
			let tt = t;
			if (tt < 0) tt += 1;
			if (tt > 1) tt -= 1;
			if (tt < 1 / 6) return p + (q - p) * 6 * tt;
			if (tt < 1 / 2) return q;
			if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
			return p;
		};
		const q = lig < 0.5 ? lig * (1 + sat) : lig + sat - lig * sat;
		const p = 2 * lig - q;
		return {
			ok: true,
			value: rgbToResult(
				hue2rgb(p, q, h + 1 / 3) * 255,
				hue2rgb(p, q, h) * 255,
				hue2rgb(p, q, h - 1 / 3) * 255
			)
		};
	}

	return {
		ok: false,
		error: 'Unsupported color format. Try #3b82f6, rgb(59, 130, 246), or hsl(217, 91%, 60%).'
	};
}
