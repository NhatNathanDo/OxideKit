import { checkInputSize, utf8ByteLength, type ToolResult } from '../types';

export interface SvgOptimizeOptions {
	removeComments?: boolean;
	removeMetadata?: boolean;
	removeXmlDecl?: boolean;
	collapseWhitespace?: boolean;
	roundDecimals?: boolean;
	precision?: number;
}

export interface SvgOptimizeMeta {
	inputBytes: number;
	outputBytes: number;
	savedBytes: number;
	savedPercent: number;
}

export function optimizeSvg(
	input: string,
	options: SvgOptimizeOptions = {}
): ToolResult<string, SvgOptimizeMeta> {
	if (!input.trim()) return { ok: false, error: 'Paste SVG markup to optimize.' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	if (!/<svg[\s>]/i.test(input)) {
		return { ok: false, error: 'Input does not appear to contain an <svg> element.' };
	}

	const {
		removeComments = true,
		removeMetadata = true,
		removeXmlDecl = true,
		collapseWhitespace = true,
		roundDecimals = true,
		precision = 2
	} = options;

	let out = input.trim();

	if (removeXmlDecl) {
		out = out.replace(/<\?xml[\s\S]*?\?>\s*/gi, '').replace(/<!DOCTYPE[\s\S]*?>\s*/gi, '');
	}
	if (removeComments) {
		out = out.replace(/<!--[\s\S]*?-->/g, '');
	}
	if (removeMetadata) {
		out = out
			.replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
			.replace(/<sodipodi:namedview[\s\S]*?(?:\/>|<\/sodipodi:namedview>)/gi, '')
			.replace(
				/\s+(?:xmlns:(?:inkscape|sodipodi|dc|cc|rdf)|inkscape:[a-zA-Z-]+|sodipodi:[a-zA-Z-]+)="[^"]*"/g,
				''
			);
	}
	if (roundDecimals) {
		const p = Math.max(0, Math.min(4, Math.floor(precision)));
		const factor = 10 ** p;
		out = out.replace(/(-?\d+\.\d{3,})/g, (num) => {
			const rounded = Math.round(Number(num) * factor) / factor;
			return String(rounded);
		});
	}
	if (collapseWhitespace) {
		out = out
			.replace(/>\s+</g, '><')
			.replace(/\s{2,}/g, ' ')
			.replace(/\s+\/>/g, '/>')
			.trim();
	}

	const inputBytes = utf8ByteLength(input);
	const outputBytes = utf8ByteLength(out);
	const savedBytes = Math.max(0, inputBytes - outputBytes);
	const savedPercent = inputBytes > 0 ? Math.round((savedBytes / inputBytes) * 1000) / 10 : 0;

	return {
		ok: true,
		value: out,
		meta: { inputBytes, outputBytes, savedBytes, savedPercent }
	};
}
