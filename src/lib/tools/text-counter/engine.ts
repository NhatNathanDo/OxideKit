import { utf8ByteLength } from '../types';

export interface TextMetrics {
	characters: number;
	charactersNoSpaces: number;
	utf8Bytes: number;
	words: number;
	lines: number;
	paragraphs: number;
	readingTimeSeconds: number;
}

export function analyzeText(input: string): TextMetrics {
	if (!input) {
		return {
			characters: 0,
			charactersNoSpaces: 0,
			utf8Bytes: 0,
			words: 0,
			lines: 0,
			paragraphs: 0,
			readingTimeSeconds: 0
		};
	}

	const characters = Array.from(input).length;
	const charactersNoSpaces = Array.from(input.replace(/\s/g, '')).length;
	const utf8Bytes = utf8ByteLength(input);
	const words = input.trim() ? input.trim().split(/\s+/).length : 0;
	const lines = input.split(/\r?\n/).length;
	const paragraphs = input
		.split(/\r?\n\s*\r?\n/)
		.map((p) => p.trim())
		.filter(Boolean).length;
	const readingTimeSeconds = Math.ceil((words / 220) * 60);

	return {
		characters,
		charactersNoSpaces,
		utf8Bytes,
		words,
		lines,
		paragraphs,
		readingTimeSeconds
	};
}
