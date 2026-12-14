import type { ToolResult } from '../types';

export interface OklchColor {
	/** Lightness 0..1 */
	l: number;
	/** Chroma 0..0.4 */
	c: number;
	/** Hue 0..360 */
	h: number;
}

export interface ColorFormats {
	oklch: OklchColor;
	oklchCss: string;
	hex: string;
	rgbCss: string;
	hslCss: string;
	r: number;
	g: number;
	b: number;
	inSrgbGamut: boolean;
}

export interface TailwindShade {
	step: number;
	hex: string;
	oklchCss: string;
	l: number;
	c: number;
	h: number;
}

function clamp(v: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, v));
}

function srgbToLinear(c: number): number {
	return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c: number): number {
	return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

/** Exact Björn Ottosson sRGB (0..255) → OKLCH */
export function rgbToOklch(r255: number, g255: number, b255: number): OklchColor {
	const r = srgbToLinear(clamp(r255 / 255, 0, 1));
	const g = srgbToLinear(clamp(g255 / 255, 0, 1));
	const b = srgbToLinear(clamp(b255 / 255, 0, 1));

	const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
	const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
	const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

	const l_ = Math.cbrt(l);
	const m_ = Math.cbrt(m);
	const s_ = Math.cbrt(s);

	const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
	const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
	const bLab = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

	const C = Math.sqrt(a * a + bLab * bLab);
	let H = (Math.atan2(bLab, a) * 180) / Math.PI;
	if (H < 0) H += 360;
	if (C < 1e-5) H = 0;

	return {
		l: clamp(Number(L.toFixed(4)), 0, 1),
		c: Number(C.toFixed(4)),
		h: Number(H.toFixed(2))
	};
}

/** Exact Björn Ottosson OKLCH → sRGB (0..255) + gamut check */
export function oklchToRgb(
	l: number,
	c: number,
	h: number
): {
	r: number;
	g: number;
	b: number;
	inSrgbGamut: boolean;
} {
	const hRad = (h * Math.PI) / 180;
	const a = c * Math.cos(hRad);
	const bLab = c * Math.sin(hRad);

	const l_ = l + 0.3963377774 * a + 0.2158037573 * bLab;
	const m_ = l - 0.1055613458 * a - 0.0638541728 * bLab;
	const s_ = l - 0.0894841775 * a - 1.291485548 * bLab;

	const l3 = l_ * l_ * l_;
	const m3 = m_ * m_ * m_;
	const s3 = s_ * s_ * s_;

	const rLin = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
	const gLin = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
	const bLin = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

	const eps = 1e-4;
	const inSrgbGamut =
		rLin >= -eps &&
		rLin <= 1 + eps &&
		gLin >= -eps &&
		gLin <= 1 + eps &&
		bLin >= -eps &&
		bLin <= 1 + eps;

	return {
		r: Math.round(clamp(linearToSrgb(clamp(rLin, 0, 1)), 0, 1) * 255),
		g: Math.round(clamp(linearToSrgb(clamp(gLin, 0, 1)), 0, 1) * 255),
		b: Math.round(clamp(linearToSrgb(clamp(bLin, 0, 1)), 0, 1) * 255),
		inSrgbGamut
	};
}

function rgbToHex(r: number, g: number, b: number): string {
	return (
		'#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('')
	);
}

function rgbToHsl(r255: number, g255: number, b255: number): { h: number; s: number; l: number } {
	const r = r255 / 255;
	const g = g255 / 255;
	const b = b255 / 255;
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const d = max - min;
	const l = (max + min) / 2;
	let h = 0;
	let s = 0;

	if (d !== 0) {
		s = d / (1 - Math.abs(2 * l - 1));
		if (max === r) h = ((g - b) / d) % 6;
		else if (max === g) h = (b - r) / d + 2;
		else h = (r - g) / d + 4;
		h = Math.round(h * 60);
		if (h < 0) h += 360;
	}

	return { h, s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb(h: number, sPct: number, lPct: number): { r: number; g: number; b: number } {
	const s = clamp(sPct / 100, 0, 1);
	const l = clamp(lPct / 100, 0, 1);
	const c = (1 - Math.abs(2 * l - 1)) * s;
	const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
	const m = l - c / 2;
	let r: number;
	let g: number;
	let b: number;
	const hh = ((h % 360) + 360) % 360;
	if (hh < 60) [r, g, b] = [c, x, 0];
	else if (hh < 120) [r, g, b] = [x, c, 0];
	else if (hh < 180) [r, g, b] = [0, c, x];
	else if (hh < 240) [r, g, b] = [0, x, c];
	else if (hh < 300) [r, g, b] = [x, 0, c];
	else [r, g, b] = [c, 0, x];

	return {
		r: Math.round((r + m) * 255),
		g: Math.round((g + m) * 255),
		b: Math.round((b + m) * 255)
	};
}

export function formatOklchCss(l: number, c: number, h: number): string {
	return `oklch(${Number((l * 100).toFixed(2))}% ${Number(c.toFixed(4))} ${Number(h.toFixed(2))})`;
}

export function oklchToFormats(l: number, c: number, h: number): ColorFormats {
	const normL = clamp(l, 0, 1);
	const normC = clamp(c, 0, 0.4);
	const normH = ((h % 360) + 360) % 360;
	const { r, g, b, inSrgbGamut } = oklchToRgb(normL, normC, normH);
	const hsl = rgbToHsl(r, g, b);

	return {
		oklch: { l: normL, c: normC, h: normH },
		oklchCss: formatOklchCss(normL, normC, normH),
		hex: rgbToHex(r, g, b),
		rgbCss: `rgb(${r}, ${g}, ${b})`,
		hslCss: `hsl(${hsl.h} ${hsl.s}% ${hsl.l}%)`,
		r,
		g,
		b,
		inSrgbGamut
	};
}

export function parseColorToOklch(input: string): ToolResult<ColorFormats> {
	const raw = input.trim();
	if (!raw) return { ok: false, error: 'Enter a HEX, RGB, HSL, or OKLCH color.' };

	// HEX (#RGB or #RRGGBB)
	const hexMatch = raw.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
	if (hexMatch) {
		const hex = hexMatch[1];
		const full =
			hex.length === 3
				? hex
						.split('')
						.map((ch) => ch + ch)
						.join('')
				: hex;
		const r = parseInt(full.slice(0, 2), 16);
		const g = parseInt(full.slice(2, 4), 16);
		const b = parseInt(full.slice(4, 6), 16);
		const oklch = rgbToOklch(r, g, b);
		return { ok: true, value: oklchToFormats(oklch.l, oklch.c, oklch.h) };
	}

	// rgb(r, g, b) or rgb(r g b)
	const rgbMatch = raw.match(/^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/i);
	if (rgbMatch) {
		const r = Number(rgbMatch[1]);
		const g = Number(rgbMatch[2]);
		const b = Number(rgbMatch[3]);
		if (r > 255 || g > 255 || b > 255) {
			return { ok: false, error: 'RGB channels must be between 0 and 255.' };
		}
		const oklch = rgbToOklch(r, g, b);
		return { ok: true, value: oklchToFormats(oklch.l, oklch.c, oklch.h) };
	}

	// hsl(h, s%, l%) or hsl(h s% l%)
	const hslMatch = raw.match(
		/^hsla?\(\s*(-?\d+(?:\.\d+)?)(?:deg)?[\s,]+(\d+(?:\.\d+)?)%[\s,]+(\d+(?:\.\d+)?)%/i
	);
	if (hslMatch) {
		const { r, g, b } = hslToRgb(Number(hslMatch[1]), Number(hslMatch[2]), Number(hslMatch[3]));
		const oklch = rgbToOklch(r, g, b);
		return { ok: true, value: oklchToFormats(oklch.l, oklch.c, oklch.h) };
	}

	// oklch(L C H) — L can be 0..1 or 0%..100%
	const oklchMatch = raw.match(
		/^oklch\(\s*(\d+(?:\.\d+)?)(%?)\s+(\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)(?:deg)?/i
	);
	if (oklchMatch) {
		const lRaw = Number(oklchMatch[1]);
		const l = oklchMatch[2] === '%' ? lRaw / 100 : lRaw;
		const c = Number(oklchMatch[3]);
		const h = Number(oklchMatch[4]);
		if (l < 0 || l > 1 || c < 0 || c > 0.5) {
			return { ok: false, error: 'OKLCH lightness must be 0–100% (0–1) and chroma 0–0.5.' };
		}
		return { ok: true, value: oklchToFormats(l, c, h) };
	}

	return {
		ok: false,
		error: 'Unsupported format. Use #RRGGBB, rgb(r, g, b), hsl(h s% l%), or oklch(L% C H).'
	};
}

const TAILWIND_CURVE: ReadonlyArray<{ step: number; l: number; chromaScale: number }> = [
	{ step: 50, l: 0.975, chromaScale: 0.16 },
	{ step: 100, l: 0.94, chromaScale: 0.3 },
	{ step: 200, l: 0.875, chromaScale: 0.52 },
	{ step: 300, l: 0.785, chromaScale: 0.76 },
	{ step: 400, l: 0.685, chromaScale: 0.94 },
	{ step: 500, l: 0.585, chromaScale: 1.0 },
	{ step: 600, l: 0.5, chromaScale: 0.96 },
	{ step: 700, l: 0.42, chromaScale: 0.85 },
	{ step: 800, l: 0.34, chromaScale: 0.7 },
	{ step: 900, l: 0.265, chromaScale: 0.55 },
	{ step: 950, l: 0.19, chromaScale: 0.4 }
];

export function generateTailwindScale(baseC: number, baseH: number): TailwindShade[] {
	const safeC = clamp(baseC, 0, 0.32);
	const safeH = ((baseH % 360) + 360) % 360;

	return TAILWIND_CURVE.map(({ step, l, chromaScale }) => {
		const c = Number((safeC * chromaScale).toFixed(4));
		const formats = oklchToFormats(l, c, safeH);
		return {
			step,
			hex: formats.hex,
			oklchCss: formats.oklchCss,
			l,
			c,
			h: safeH
		};
	});
}

export function formatTailwindV4Theme(shades: TailwindShade[], tokenName = 'brand'): string {
	const cleanName = tokenName.toLowerCase().replace(/[^a-z0-9-]/g, '') || 'brand';
	const lines = shades.map((s) => `  --color-${cleanName}-${s.step}: ${s.oklchCss};`);
	return `@theme {\n${lines.join('\n')}\n}`;
}
