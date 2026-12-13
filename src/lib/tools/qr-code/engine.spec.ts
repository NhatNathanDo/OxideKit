import { describe, expect, it } from 'vitest';
import { generateQrCode } from './engine';

describe('qr-code engine', () => {
	it('generates SVG and PNG data URL locally', async () => {
		const res = await generateQrCode('https://oxidekit.vercel.app', 'M');
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.svg).toContain('<svg');
			expect(res.value.dataUrl).toMatch(/^data:image\/png;base64,/);
		}
	});
});
