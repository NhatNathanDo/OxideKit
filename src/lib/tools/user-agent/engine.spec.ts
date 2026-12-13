import { describe, expect, it } from 'vitest';
import { parseUserAgent } from './engine';

describe('user-agent engine', () => {
	it('detects browser, engine, OS, and device type', () => {
		const res = parseUserAgent(
			'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
		);
		expect(res.browser).toContain('Chrome 131');
		expect(res.engine).toBe('Blink');
		expect(res.os).toBe('Linux');
		expect(res.device).toBe('Desktop');
	});
});
