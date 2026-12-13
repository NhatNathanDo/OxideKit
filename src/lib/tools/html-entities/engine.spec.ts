import { describe, expect, it } from 'vitest';
import { decodeHtmlEntities, encodeHtmlEntities } from './engine';

describe('html-entities engine', () => {
	it('encodes HTML special characters safely', () => {
		expect(encodeHtmlEntities('<script>alert("x")</script>')).toEqual({
			ok: true,
			value: '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'
		});
	});

	it('decodes named, decimal, and hex entities without DOM/XSS', () => {
		expect(decodeHtmlEntities('&lt;div&gt; &#39;ok&#39; &#x1f680; &copy;')).toEqual({
			ok: true,
			value: "<div> 'ok' 🚀 ©"
		});
	});
});
