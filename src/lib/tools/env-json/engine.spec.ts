import { describe, expect, it } from 'vitest';
import { envToJson, jsonToEnv } from './engine';

describe('env-json engine', () => {
	it('round-trips .env files and JSON cleanly', () => {
		const env = '# comment\nPORT=3000\nexport APP_NAME="Dev Space"\n';
		const jsonRes = envToJson(env);
		expect(jsonRes.ok).toBe(true);
		if (jsonRes.ok) {
			expect(JSON.parse(jsonRes.value)).toEqual({ PORT: '3000', APP_NAME: 'Dev Space' });
			const back = jsonToEnv(jsonRes.value);
			expect(back).toEqual({ ok: true, value: 'PORT=3000\nAPP_NAME="Dev Space"' });
		}
	});
});
