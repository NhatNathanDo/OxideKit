import { formatBytes, type ToolResult } from '../types';

export type OutputImageMime = 'image/webp' | 'image/jpeg' | 'image/png';

export interface OutputFormatOption {
	mime: OutputImageMime;
	label: string;
	ext: string;
	supportsQuality: boolean;
}

export const OUTPUT_IMAGE_FORMATS: readonly OutputFormatOption[] = [
	{ mime: 'image/webp', label: 'WebP (Smallest)', ext: 'webp', supportsQuality: true },
	{ mime: 'image/jpeg', label: 'JPEG (Photos)', ext: 'jpg', supportsQuality: true },
	{ mime: 'image/png', label: 'PNG (Lossless)', ext: 'png', supportsQuality: false }
];

export const MAX_IMAGE_FILE_BYTES = 25 * 1024 * 1024; // 25 MB local browser cap

export function validateImageFile(mime: string, sizeBytes: number): ToolResult<true> {
	if (!mime.startsWith('image/')) {
		return { ok: false, error: 'Please select a valid image file (PNG, JPEG, WebP, GIF, SVG).' };
	}
	if (sizeBytes <= 0) {
		return { ok: false, error: 'Selected image file is empty.' };
	}
	if (sizeBytes > MAX_IMAGE_FILE_BYTES) {
		return {
			ok: false,
			error: `Image exceeds 25 MB browser memory limit (${formatBytes(sizeBytes)}).`
		};
	}
	return { ok: true, value: true };
}

export function computeTargetDimensions(
	srcWidth: number,
	srcHeight: number,
	maxWidth?: number,
	maxHeight?: number
): { width: number; height: number; scaled: boolean } {
	if (srcWidth <= 0 || srcHeight <= 0) {
		return { width: 0, height: 0, scaled: false };
	}

	let ratio = 1;
	if (maxWidth && maxWidth > 0 && srcWidth > maxWidth) {
		ratio = Math.min(ratio, maxWidth / srcWidth);
	}
	if (maxHeight && maxHeight > 0 && srcHeight > maxHeight) {
		ratio = Math.min(ratio, maxHeight / srcHeight);
	}

	const width = Math.max(1, Math.round(srcWidth * ratio));
	const height = Math.max(1, Math.round(srcHeight * ratio));
	return { width, height, scaled: ratio < 1 };
}

export interface CompressionStats {
	originalBytes: number;
	convertedBytes: number;
	savedBytes: number;
	savedPercent: number;
	summary: string;
}

export function computeCompressionStats(
	originalBytes: number,
	convertedBytes: number
): CompressionStats {
	const savedBytes = originalBytes - convertedBytes;
	const savedPercent =
		originalBytes > 0 ? Number(((savedBytes / originalBytes) * 100).toFixed(1)) : 0;

	const summary =
		savedBytes >= 0
			? `Saved ${formatBytes(savedBytes)} (${savedPercent}% smaller)`
			: `Larger by ${formatBytes(Math.abs(savedBytes))} (+${Math.abs(savedPercent)}%)`;

	return {
		originalBytes,
		convertedBytes,
		savedBytes,
		savedPercent,
		summary
	};
}

export function buildOutputFilename(originalName: string, targetMime: OutputImageMime): string {
	const format = OUTPUT_IMAGE_FORMATS.find((f) => f.mime === targetMime);
	const ext = format?.ext ?? 'webp';
	const base = originalName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9._-]/g, '_') || 'image';
	return `${base}.${ext}`;
}
