import type { ToolResult } from '../types';

export type NumberBase = 2 | 8 | 10 | 16;

export interface BaseConversionResult {
	binary: string;
	octal: string;
	decimal: string;
	hex: string;
}

const VALIDATORS: Record<NumberBase, RegExp> = {
	2: /^-?[01]+$/,
	8: /^-?[0-7]+$/,
	10: /^-?[0-9]+$/,
	16: /^-?[0-9a-fA-F]+$/
};

export function convertNumberBase(
	input: string,
	fromBase: NumberBase
): ToolResult<BaseConversionResult> {
	const cleaned = input
		.trim()
		.replaceAll('_', '')
		.replace(/^0[bBoOxX]/, '');
	if (!cleaned) {
		return { ok: false, error: 'Enter an integer to convert.' };
	}

	if (!VALIDATORS[fromBase].test(cleaned)) {
		return { ok: false, error: `Invalid digits for Base ${fromBase}.` };
	}

	const negative = cleaned.startsWith('-');
	const absStr = negative ? cleaned.slice(1) : cleaned;

	let value: bigint;
	try {
		if (fromBase === 2) value = BigInt(`0b${absStr}`);
		else if (fromBase === 8) value = BigInt(`0o${absStr}`);
		else if (fromBase === 16) value = BigInt(`0x${absStr}`);
		else value = BigInt(absStr);
	} catch {
		return { ok: false, error: 'Failed to parse integer.' };
	}

	const sign = negative && value !== 0n ? '-' : '';
	return {
		ok: true,
		value: {
			binary: `${sign}${value.toString(2)}`,
			octal: `${sign}${value.toString(8)}`,
			decimal: `${sign}${value.toString(10)}`,
			hex: `${sign}${value.toString(16).toUpperCase()}`
		}
	};
}
