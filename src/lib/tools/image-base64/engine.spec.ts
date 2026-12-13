import { describe, expect, it } from 'vitest';
import { parseImageDataUri } from './engine';

const TINY_PNG =
	'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

describe('image-base64 engine', () => {
	it('parses a valid PNG data URI and builds CSS/HTML snippets', () => {
		const res = parseImageDataUri(TINY_PNG);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.mime).toBe('image/png');
			expect(res.value.byteSize).toBeGreaterThan(50);
			expect(res.value.cssBackground).toContain('url("data:image/png;base64,');
			expect(res.value.htmlImg).toContain('<img src="data:image/png;base64,');
		}
	});

	it('rejects non-image MIME types', () => {
		expect(parseImageDataUri('data:text/html;base64,PGgxPkhlbGxvPC9oMT4=').ok).toBe(false);
	});
});
