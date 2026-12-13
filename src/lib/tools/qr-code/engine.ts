import QRCode from 'qrcode';
import type { ToolResult } from '../types';

export type QrErrorCorrection = 'L' | 'M' | 'Q' | 'H';

export interface QrOutput {
	svg: string;
	dataUrl: string;
}

export async function generateQrCode(
	text: string,
	level: QrErrorCorrection = 'M'
): Promise<ToolResult<QrOutput>> {
	const trimmed = text.trim();
	if (!trimmed) return { ok: false, error: 'Enter a URL or text to generate a QR code.' };
	if (new TextEncoder().encode(trimmed).byteLength > 2900) {
		return { ok: false, error: 'Input exceeds QR code capacity (~2,900 bytes).' };
	}

	try {
		const [svg, dataUrl] = await Promise.all([
			QRCode.toString(trimmed, { type: 'svg', errorCorrectionLevel: level, margin: 2 }),
			QRCode.toDataURL(trimmed, { errorCorrectionLevel: level, margin: 2, width: 320 })
		]);
		return { ok: true, value: { svg, dataUrl } };
	} catch (err) {
		return { ok: false, error: err instanceof Error ? err.message : 'Failed to generate QR code.' };
	}
}
