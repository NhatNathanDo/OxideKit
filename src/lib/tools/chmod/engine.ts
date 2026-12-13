import type { ToolResult } from '../types';

export interface ChmodBits {
	owner: { r: boolean; w: boolean; x: boolean };
	group: { r: boolean; w: boolean; x: boolean };
	public: { r: boolean; w: boolean; x: boolean };
}

export interface ChmodSummary {
	octal: string;
	symbolic: string;
	command: string;
}

function tripleToOctal(t: { r: boolean; w: boolean; x: boolean }): number {
	return (t.r ? 4 : 0) + (t.w ? 2 : 0) + (t.x ? 1 : 0);
}

function tripleToSym(t: { r: boolean; w: boolean; x: boolean }): string {
	return `${t.r ? 'r' : '-'}${t.w ? 'w' : '-'}${t.x ? 'x' : '-'}`;
}

export function bitsToChmod(bits: ChmodBits): ChmodSummary {
	const octal = `${tripleToOctal(bits.owner)}${tripleToOctal(bits.group)}${tripleToOctal(bits.public)}`;
	const symbolic = `${tripleToSym(bits.owner)}${tripleToSym(bits.group)}${tripleToSym(bits.public)}`;
	return { octal, symbolic, command: `chmod ${octal} <file>` };
}

export function octalToBits(octalInput: string): ToolResult<ChmodBits> {
	const trimmed = octalInput.trim();
	if (!/^[0-7]{3}$/.test(trimmed)) {
		return { ok: false, error: 'Enter a 3-digit octal mode between 000 and 777 (e.g. 755).' };
	}
	const decode = (d: number) => ({
		r: Boolean(d & 4),
		w: Boolean(d & 2),
		x: Boolean(d & 1)
	});
	return {
		ok: true,
		value: {
			owner: decode(Number(trimmed[0])),
			group: decode(Number(trimmed[1])),
			public: decode(Number(trimmed[2]))
		}
	};
}
