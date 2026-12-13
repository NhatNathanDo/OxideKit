import type { ToolResult } from '../types';

export interface ClampInput {
	minSizePx: number;
	maxSizePx: number;
	minViewportPx: number;
	maxViewportPx: number;
	rootFontSizePx: number;
}

export interface ClampOutput {
	css: string;
	minRem: string;
	maxRem: string;
	slopeVw: string;
	interceptRem: string;
}

function fmt(n: number): string {
	return Number(n.toFixed(4)).toString();
}

export function calculateCssClamp(input: ClampInput): ToolResult<ClampOutput> {
	const { minSizePx, maxSizePx, minViewportPx, maxViewportPx, rootFontSizePx } = input;
	if (rootFontSizePx <= 0) return { ok: false, error: 'Root font size must be greater than 0.' };
	if (maxViewportPx <= minViewportPx) {
		return { ok: false, error: 'Max viewport width must be greater than min viewport width.' };
	}

	const minRem = minSizePx / rootFontSizePx;
	const maxRem = maxSizePx / rootFontSizePx;
	const minVw = minViewportPx / 100;
	const maxVw = maxViewportPx / 100;

	const slope = (maxSizePx - minSizePx) / (maxVw - minVw); // px per vw -> actually slope in vw units
	const slopeVw = ((maxSizePx - minSizePx) / (maxViewportPx - minViewportPx)) * 100;
	const interceptPx = minSizePx - slope * minVw;
	const interceptRem = interceptPx / rootFontSizePx;

	const preferred =
		interceptRem >= 0
			? `${fmt(interceptRem)}rem + ${fmt(slopeVw)}vw`
			: `${fmt(slopeVw)}vw - ${fmt(Math.abs(interceptRem))}rem`;

	const low = Math.min(minRem, maxRem);
	const high = Math.max(minRem, maxRem);
	const css = `clamp(${fmt(low)}rem, ${preferred}, ${fmt(high)}rem)`;

	return {
		ok: true,
		value: {
			css,
			minRem: `${fmt(minRem)}rem`,
			maxRem: `${fmt(maxRem)}rem`,
			slopeVw: `${fmt(slopeVw)}vw`,
			interceptRem: `${fmt(interceptRem)}rem`
		}
	};
}

export function pxToRem(px: number, rootPx = 16): string {
	if (rootPx <= 0) return '0rem';
	return `${fmt(px / rootPx)}rem`;
}

export function remToPx(rem: number, rootPx = 16): string {
	return `${fmt(rem * rootPx)}px`;
}
