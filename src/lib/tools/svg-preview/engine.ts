import { checkInputSize, utf8ByteLength, type ToolResult } from '../types';

export interface SvgResult {
	sanitized: string;
	minified: string;
	dataUri: string;
	cssBackground: string;
	originalBytes: number;
	minifiedBytes: number;
}

// Strips <script>, <foreignObject>, inline on* handlers, and javascript: hrefs (SEC-006)
export function sanitizeSvg(raw: string): string {
	return raw
		.replace(/<script[\s\S]*?<\/script>/gi, '')
		.replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
		.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
		.replace(/(?:xlink:)?href\s*=\s*["']\s*javascript:[^"']*["']/gi, '');
}

export function processSvg(input: string): ToolResult<SvgResult> {
	const trimmed = input.trim();
	if (!trimmed) return { ok: false, error: 'Paste an <svg>...</svg> snippet.' };
	const sizeCheck = checkInputSize(trimmed);
	if (!sizeCheck.ok) return sizeCheck;

	if (!/<svg[\s>]/i.test(trimmed)) {
		return { ok: false, error: 'Input does not contain a valid <svg> root element.' };
	}

	const sanitized = sanitizeSvg(trimmed);
	const minified = sanitized
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/>\s+</g, '><')
		.replace(/\s{2,}/g, ' ')
		.trim();

	const encoded = encodeURIComponent(minified)
		.replaceAll('%20', ' ')
		.replaceAll('%3D', '=')
		.replaceAll('%3A', ':')
		.replaceAll('%2F', '/')
		.replaceAll('%22', "'");

	const dataUri = `data:image/svg+xml,${encoded}`;

	return {
		ok: true,
		value: {
			sanitized,
			minified,
			dataUri,
			cssBackground: `background-image: url("${dataUri}");`,
			originalBytes: utf8ByteLength(trimmed),
			minifiedBytes: utf8ByteLength(minified)
		}
	};
}
