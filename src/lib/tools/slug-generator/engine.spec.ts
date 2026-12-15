import { describe, expect, it } from 'vitest';
import { generateSlug } from './engine';

describe('slug-generator engine', () => {
	it('transliterates Vietnamese and Unicode characters into clean URL slugs', () => {
		expect(generateSlug('Hướng dẫn triển khai SvelteKit 5 trên Vercel!')).toBe(
			'huong-dan-trien-khai-sveltekit-5-tren-vercel'
		);
		expect(generateSlug('Đánh giá hiệu năng API 2026', { separator: '_' })).toBe(
			'danh_gia_hieu_nang_api_2026'
		);
	});

	it('preserves file extension when requested', () => {
		expect(generateSlug('Báo cáo Tài chính (Q4).PDF', { preserveExtension: true })).toBe(
			'bao-cao-tai-chinh-q4.pdf'
		);
	});
});
