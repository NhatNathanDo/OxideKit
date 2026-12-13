import { describe, expect, it } from 'vitest';
import { generateLorem } from './engine';

describe('lorem-generator engine', () => {
	it('generates paragraphs and valid mock JSON records', () => {
		const paras = generateLorem('paragraphs', 3, 1);
		expect(paras.split('\n\n')).toHaveLength(3);

		const mock = generateLorem('mock-json', 4, 2);
		const parsed = JSON.parse(mock) as unknown[];
		expect(parsed).toHaveLength(4);
	});
});
