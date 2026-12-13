import { describe, expect, it } from 'vitest';
import { convertConfigFormat } from './engine';

describe('toml-converter engine', () => {
	it('converts TOML to JSON and back cleanly', () => {
		const toml = `[package]\nname = "oxidekit"\nversion = "1.0.0"\n\n[features]\nlocal = true\n`;
		const toJson = convertConfigFormat(toml, 'toml', 'json');
		expect(toJson.ok).toBe(true);
		if (toJson.ok) {
			const obj = JSON.parse(toJson.value) as {
				package: { name: string };
				features: { local: boolean };
			};
			expect(obj.package.name).toBe('oxidekit');
			expect(obj.features.local).toBe(true);

			const back = convertConfigFormat(toJson.value, 'json', 'toml');
			expect(back.ok).toBe(true);
			if (back.ok) {
				expect(back.value).toContain('name = "oxidekit"');
			}
		}
	});

	it('converts TOML to YAML', () => {
		const res = convertConfigFormat('port = 8080\nhost = "127.0.0.1"', 'toml', 'yaml');
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value).toContain('port: 8080');
			expect(res.value).toContain('host: 127.0.0.1');
		}
	});

	it('rejects non-object root when serializing to TOML', () => {
		const res = convertConfigFormat('[1, 2, 3]', 'json', 'toml');
		expect(res.ok).toBe(false);
	});
});
