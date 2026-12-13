import { describe, expect, it } from 'vitest';
import { jsonToYaml, yamlToJson } from './engine';

describe('json-yaml engine', () => {
	it('converts JSON to YAML with configurable indent', () => {
		const res = jsonToYaml('{"app":"oxidekit","ports":[80,443]}', { indent: 2 });
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value).toContain('app: oxidekit');
			expect(res.value).toContain('- 80');
		}
	});

	it('converts YAML back to formatted JSON', () => {
		const res = yamlToJson('app: oxidekit\nenabled: true\n', { indent: 2 });
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(JSON.parse(res.value)).toEqual({ app: 'oxidekit', enabled: true });
		}
	});

	it('returns line/column errors for malformed YAML', () => {
		const res = yamlToJson('a: [1, 2\nb: 3');
		expect(res.ok).toBe(false);
		if (!res.ok) {
			expect(res.line).toBeDefined();
		}
	});
});
