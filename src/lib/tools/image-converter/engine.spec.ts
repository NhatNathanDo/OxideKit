import { describe, expect, it } from 'vitest';
import {
	buildOutputFilename,
	computeCompressionStats,
	computeTargetDimensions,
	MAX_IMAGE_FILE_BYTES,
	validateImageFile
} from './engine';

describe('Local Image Converter Engine', () => {
	it('validates image MIME type and size limits', () => {
		expect(validateImageFile('image/png', 1024).ok).toBe(true);
		expect(validateImageFile('application/pdf', 1024).ok).toBe(false);
		expect(validateImageFile('image/jpeg', MAX_IMAGE_FILE_BYTES + 1).ok).toBe(false);
	});

	it('computes aspect-ratio-preserving target dimensions without upscaling', () => {
		expect(computeTargetDimensions(1920, 1080, 960)).toEqual({
			width: 960,
			height: 540,
			scaled: true
		});
		expect(computeTargetDimensions(800, 600, 1200)).toEqual({
			width: 800,
			height: 600,
			scaled: false
		});
	});

	it('computes compression savings and output filenames accurately', () => {
		const stats = computeCompressionStats(200_000, 50_000);
		expect(stats.savedPercent).toBe(75);
		expect(stats.summary).toContain('75% smaller');

		expect(buildOutputFilename('hero banner.png', 'image/webp')).toBe('hero_banner.webp');
		expect(buildOutputFilename('photo.webp', 'image/jpeg')).toBe('photo.jpg');
	});
});
