import { describe, expect, it } from 'vitest';
import { curlToFetch, curlToGo, curlToPhp, parseCurlCommand } from './engine';

describe('curl-converter engine', () => {
	it('parses cURL headers, method, and body and generates JS/Go/PHP snippets', () => {
		const res = parseCurlCommand(
			`curl -X POST 'https://api.example.com/users' -H 'Content-Type: application/json' -d '{"name":"Ada"}'`
		);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.method).toBe('POST');
			expect(res.value.headers['Content-Type']).toBe('application/json');
			expect(curlToFetch(res.value)).toContain('fetch("https://api.example.com/users"');
			expect(curlToGo(res.value)).toContain('http.NewRequest("POST"');
			expect(curlToPhp(res.value)).toContain('curl_init("https://api.example.com/users")');
		}
	});
});
