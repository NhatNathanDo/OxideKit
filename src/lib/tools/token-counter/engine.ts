import { checkInputSize, utf8ByteLength, type ToolResult } from '../types';

export interface LlmModelSpec {
	id: string;
	name: string;
	provider: 'OpenAI' | 'Anthropic' | 'Google' | 'Meta';
	contextWindow: number;
	inputPerMillionUsd: number;
	outputPerMillionUsd: number;
	/** Relative tokenizer density vs o200k_base baseline */
	densityFactor: number;
}

export interface ModelTokenEstimate {
	model: LlmModelSpec;
	inputTokens: number;
	outputTokens: number;
	contextUsagePercent: number;
	exceedsContext: boolean;
	inputCostUsd: number;
	outputCostUsd: number;
	totalCostUsd: number;
}

export interface TokenAnalysis {
	characters: number;
	words: number;
	lines: number;
	bytes: number;
	baseTokens: number;
	models: ModelTokenEstimate[];
}

export const LLM_MODELS: readonly LlmModelSpec[] = [
	{
		id: 'gpt-4o',
		name: 'GPT-4o',
		provider: 'OpenAI',
		contextWindow: 128_000,
		inputPerMillionUsd: 2.5,
		outputPerMillionUsd: 10.0,
		densityFactor: 1.0
	},
	{
		id: 'gpt-4o-mini',
		name: 'GPT-4o mini',
		provider: 'OpenAI',
		contextWindow: 128_000,
		inputPerMillionUsd: 0.15,
		outputPerMillionUsd: 0.6,
		densityFactor: 1.0
	},
	{
		id: 'o3-mini',
		name: 'o3-mini',
		provider: 'OpenAI',
		contextWindow: 200_000,
		inputPerMillionUsd: 1.1,
		outputPerMillionUsd: 4.4,
		densityFactor: 1.0
	},
	{
		id: 'claude-sonnet',
		name: 'Claude Sonnet',
		provider: 'Anthropic',
		contextWindow: 200_000,
		inputPerMillionUsd: 3.0,
		outputPerMillionUsd: 15.0,
		densityFactor: 1.06
	},
	{
		id: 'claude-haiku',
		name: 'Claude Haiku',
		provider: 'Anthropic',
		contextWindow: 200_000,
		inputPerMillionUsd: 0.8,
		outputPerMillionUsd: 4.0,
		densityFactor: 1.06
	},
	{
		id: 'gemini-2-5-pro',
		name: 'Gemini 2.5 Pro',
		provider: 'Google',
		contextWindow: 1_000_000,
		inputPerMillionUsd: 1.25,
		outputPerMillionUsd: 10.0,
		densityFactor: 1.0
	},
	{
		id: 'gemini-2-5-flash',
		name: 'Gemini 2.5 Flash',
		provider: 'Google',
		contextWindow: 1_000_000,
		inputPerMillionUsd: 0.15,
		outputPerMillionUsd: 0.6,
		densityFactor: 1.0
	},
	{
		id: 'llama-4-maverick',
		name: 'Llama 4 Maverick',
		provider: 'Meta',
		contextWindow: 1_000_000,
		inputPerMillionUsd: 0.2,
		outputPerMillionUsd: 0.6,
		densityFactor: 1.02
	}
];

/**
 * BPE-calibrated local token estimator (no network calls, no heavy vocab bundle).
 * Splits ASCII words, 1-3 digit runs, punctuation/code operators, whitespace, and non-ASCII/CJK chars.
 */
export function estimateTokens(text: string): number {
	if (!text) return 0;

	const chunks =
		text.match(
			/[A-Za-z]+(?:'[A-Za-z]+)?|\d{1,3}|[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]|[^\sA-Za-z0-9\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]+|\s+/gu
		) ?? [];

	let tokens = 0;
	for (const chunk of chunks) {
		if (/^\s+$/.test(chunk)) {
			// Single spaces usually merge with the next word; count newlines & long indentation
			const newlines = (chunk.match(/\n/g) ?? []).length;
			const extraSpaces = Math.max(0, chunk.length - newlines - 1);
			tokens += newlines + Math.floor(extraSpaces / 4);
		} else if (/^[A-Za-z']+$/.test(chunk)) {
			// Common English words are 1 token; long identifiers split ~every 4.5 chars
			tokens += chunk.length <= 7 ? 1 : Math.ceil(chunk.length / 4.5);
		} else if (/^\d+$/.test(chunk)) {
			tokens += 1;
		} else if (/^[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]$/.test(chunk)) {
			// CJK characters average ~1.5 tokens in UTF-8 BPE vocabularies
			tokens += 1.5;
		} else {
			// Punctuation, Unicode diacritics, emoji, code symbols
			const hasNonAscii = /[^\x20-\x7e]/.test(chunk);
			if (hasNonAscii) {
				tokens += Math.ceil(utf8ByteLength(chunk) / 2);
			} else {
				tokens += Math.ceil(chunk.length / 2);
			}
		}
	}

	return Math.max(1, Math.round(tokens));
}

export function analyzePrompt(text: string, expectedOutputTokens = 0): ToolResult<TokenAnalysis> {
	const sizeCheck = checkInputSize(text);
	if (!sizeCheck.ok) return sizeCheck;

	const safeOutput = Math.max(
		0,
		Math.floor(Number.isFinite(expectedOutputTokens) ? expectedOutputTokens : 0)
	);
	const characters = text.length;
	const trimmed = text.trim();
	const words = trimmed ? trimmed.split(/\s+/).length : 0;
	const lines = text ? text.split(/\r?\n/).length : 0;
	const bytes = utf8ByteLength(text);
	const baseTokens = estimateTokens(text);

	const models: ModelTokenEstimate[] = LLM_MODELS.map((model) => {
		const inputTokens =
			baseTokens === 0 ? 0 : Math.max(1, Math.round(baseTokens * model.densityFactor));
		const totalTokens = inputTokens + safeOutput;
		const contextUsagePercent = Number(((totalTokens / model.contextWindow) * 100).toFixed(2));
		const inputCostUsd = (inputTokens / 1_000_000) * model.inputPerMillionUsd;
		const outputCostUsd = (safeOutput / 1_000_000) * model.outputPerMillionUsd;

		return {
			model,
			inputTokens,
			outputTokens: safeOutput,
			contextUsagePercent,
			exceedsContext: totalTokens > model.contextWindow,
			inputCostUsd,
			outputCostUsd,
			totalCostUsd: inputCostUsd + outputCostUsd
		};
	});

	return {
		ok: true,
		value: {
			characters,
			words,
			lines,
			bytes,
			baseTokens,
			models
		}
	};
}

export function formatUsd(amount: number): string {
	if (amount === 0) return '$0.00';
	if (amount < 0.0001) return '<$0.0001';
	if (amount < 0.01) return `$${amount.toFixed(4)}`;
	return `$${amount.toFixed(4)}`;
}
