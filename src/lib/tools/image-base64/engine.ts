import type { ToolResult } from '../types';

export interface ParsedDataUri {
	mime: string;
	rawBase64: string;
	dataUri: string;
	byteSize: number;
	cssBackground: string;
	htmlImg: string;
}

const ALLOWED_IMAGE_MIME = /^image\/(png|jpeg|jpg|gif|webp|avif|svg\+xml|x-icon|bmp)$/i;

export function parseImageDataUri(input: string): ToolResult<ParsedDataUri> {
	const trimmed = input.trim();
	if (!trimmed) return { ok: false, error: 'Paste a Base64 image Data URI or upload an image.' };

	let mime = 'image/png';
	let rawBase64: string;

	const match = trimmed.match(/^data:([^;]+);base64,([\s\S]+)$/i);
	if (match) {
		mime = match[1].toLowerCase();
		rawBase64 = match[2].replace(/\s+/g, '');
	} else {
		rawBase64 = trimmed.replace(/\s+/g, '');
	}

	if (!ALLOWED_IMAGE_MIME.test(mime)) {
		return { ok: false, error: `Unsupported image MIME type "${mime}".` };
	}
	if (!rawBase64 || !/^[A-Za-z0-9+/=]+$/.test(rawBase64)) {
		return { ok: false, error: 'Invalid Base64 characters in image payload.' };
	}

	const padding = rawBase64.endsWith('==') ? 2 : rawBase64.endsWith('=') ? 1 : 0;
	const byteSize = Math.max(0, Math.floor((rawBase64.length * 3) / 4) - padding);
	const dataUri = `data:${mime};base64,${rawBase64}`;

	return {
		ok: true,
		value: {
			mime,
			rawBase64,
			dataUri,
			byteSize,
			cssBackground: `background-image: url("${dataUri}");`,
			htmlImg: `<img src="${dataUri}" alt="" />`
		}
	};
}
