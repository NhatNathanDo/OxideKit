import { describe, expect, it } from 'vitest';
import { renderMarkdownSafe } from './engine';

describe('markdown-preview engine', () => {
	it('renders headings, bold, inline code, and lists', () => {
		const html = renderMarkdownSafe('# Hello\n\n- **Item** `code`');
		expect(html).toContain('<h1>Hello</h1>');
		expect(html).toContain('<li><strong>Item</strong> <code>code</code></li>');
	});

	it('neutralizes XSS payloads including script tags and javascript: links (SEC-006)', () => {
		const html = renderMarkdownSafe('<script>alert(1)</script> [click](javascript:alert(1))');
		expect(html).not.toContain('<script>');
		expect(html).not.toContain('javascript:');
		expect(html).toContain('&lt;script&gt;');
	});
});
