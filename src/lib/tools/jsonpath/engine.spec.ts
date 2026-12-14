import { describe, expect, it } from 'vitest';
import { evaluateJsonPath } from './engine';

const SAMPLE = JSON.stringify({
	store: {
		name: 'OxideKit Books',
		books: [
			{ title: 'Clean Code', price: 32, inStock: true },
			{ title: 'Designing Data-Intensive Apps', price: 45, inStock: true },
			{ title: 'Legacy PHP', price: 12, inStock: false }
		]
	}
});

describe('JSONPath Evaluator Engine', () => {
	it('evaluates child, wildcard, negative index, and slice selectors', () => {
		const titles = evaluateJsonPath(SAMPLE, '$.store.books[*].title');
		expect(titles.ok).toBe(true);
		if (!titles.ok) return;
		expect(titles.value.count).toBe(3);
		expect(titles.value.matches.map((m) => m.value)).toEqual([
			'Clean Code',
			'Designing Data-Intensive Apps',
			'Legacy PHP'
		]);

		const last = evaluateJsonPath(SAMPLE, '$.store.books[-1].title');
		expect(last.ok && last.value.matches[0]?.value).toBe('Legacy PHP');

		const slice = evaluateJsonPath(SAMPLE, '$.store.books[0:2].title');
		expect(slice.ok && slice.value.count).toBe(2);
	});

	it('evaluates recursive descent and filter predicates safely', () => {
		const prices = evaluateJsonPath(SAMPLE, '$..price');
		expect(prices.ok && prices.value.matches.map((m) => m.value)).toEqual([32, 45, 12]);

		const filtered = evaluateJsonPath(
			SAMPLE,
			'$.store.books[?(@.price < 40 && @.inStock == true)].title'
		);
		expect(filtered.ok).toBe(true);
		if (!filtered.ok) return;
		expect(filtered.value.matches.map((m) => m.value)).toEqual(['Clean Code']);
	});

	it('returns clear errors on malformed JSONPath or JSON', () => {
		expect(evaluateJsonPath(SAMPLE, 'store.books').ok).toBe(false);
		expect(evaluateJsonPath('{ invalid', '$').ok).toBe(false);
	});
});
