import { describe, expect, it } from 'vitest';
import { satisfiesSemverRange, sortSemverList } from './engine';

describe('semver-tester engine', () => {
	it('evaluates caret, tilde, and comparator ranges', () => {
		expect(satisfiesSemverRange('1.4.2', '^1.2.0')).toEqual({ ok: true, value: true });
		expect(satisfiesSemverRange('2.0.0', '^1.2.0')).toEqual({ ok: true, value: false });
		expect(satisfiesSemverRange('1.2.9', '~1.2.3')).toEqual({ ok: true, value: true });
		expect(satisfiesSemverRange('1.3.0', '~1.2.3')).toEqual({ ok: true, value: false });
		expect(satisfiesSemverRange('2.1.0', '>=2.0.0 <3.0.0')).toEqual({ ok: true, value: true });
	});

	it('sorts semver lists including prereleases', () => {
		const res = sortSemverList('1.0.0-alpha.1\n2.0.0\n1.0.0\n1.0.0-beta.1', 'desc');
		expect(res.sorted).toEqual(['2.0.0', '1.0.0', '1.0.0-beta.1', '1.0.0-alpha.1']);
		expect(res.invalid).toEqual([]);
	});
});
