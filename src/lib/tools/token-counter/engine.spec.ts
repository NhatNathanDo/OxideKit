import { describe, expect, it } from 'vitest';
import { analyzePrompt, estimateTokens, formatUsd, LLM_MODELS } from './engine';

describe('LLM Token Counter Engine', () => {
	it('returns zero tokens and zero cost for empty input', () => {
		const res = analyzePrompt('', 0);
		expect(res.ok).toBe(true);
		if (!res.ok) return;
		expect(res.value.baseTokens).toBe(0);
		expect(res.value.words).toBe(0);
		expect(res.value.models).toHaveLength(LLM_MODELS.length);
		expect(res.value.models[0].totalCostUsd).toBe(0);
	});

	it('estimates reasonable BPE token counts for English prose and JSON code', () => {
		const prose = 'You are a helpful TypeScript architect reviewing a pull request.';
		const proseTokens = estimateTokens(prose);
		expect(proseTokens).toBeGreaterThanOrEqual(9);
		expect(proseTokens).toBeLessThanOrEqual(18);

		const json = JSON.stringify({ id: 123456, status: 'active', roles: ['admin', 'editor'] });
		const jsonTokens = estimateTokens(json);
		expect(jsonTokens).toBeGreaterThan(10);
	});

	it('computes input and output costs accurately across models', () => {
		const res = analyzePrompt('Hello world from OxideKit', 1000);
		expect(res.ok).toBe(true);
		if (!res.ok) return;
		const gpt4o = res.value.models.find((m) => m.model.id === 'gpt-4o');
		expect(gpt4o).toBeDefined();
		expect(gpt4o!.outputCostUsd).toBeCloseTo(0.01, 6);
		expect(gpt4o!.totalCostUsd).toBeGreaterThan(gpt4o!.outputCostUsd);
		expect(gpt4o!.exceedsContext).toBe(false);
	});

	it('formats tiny USD costs cleanly', () => {
		expect(formatUsd(0)).toBe('$0.00');
		expect(formatUsd(0.00001)).toBe('<$0.0001');
		expect(formatUsd(0.0125)).toBe('$0.0125');
	});
});
