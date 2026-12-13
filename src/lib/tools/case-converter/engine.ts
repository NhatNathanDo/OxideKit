export interface CaseConversions {
	camelCase: string;
	PascalCase: string;
	snake_case: string;
	'kebab-case': string;
	CONSTANT_CASE: string;
	'Title Case': string;
	'Sentence case': string;
	lowercase: string;
	UPPERCASE: string;
}

function tokenizeWords(line: string): string[] {
	return line
		.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
		.replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
		.replace(/[^a-zA-Z0-9]+/g, ' ')
		.trim()
		.split(/\s+/)
		.filter(Boolean);
}

function mapLines(input: string, fn: (words: string[], raw: string) => string): string {
	if (!input) return '';
	return input
		.split('\n')
		.map((line) => {
			const words = tokenizeWords(line);
			return words.length === 0 ? '' : fn(words, line);
		})
		.join('\n');
}

function cap(w: string): string {
	return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
}

export function convertAllCases(input: string): CaseConversions {
	return {
		camelCase: mapLines(input, (ws) =>
			ws.map((w, i) => (i === 0 ? w.toLowerCase() : cap(w))).join('')
		),
		PascalCase: mapLines(input, (ws) => ws.map(cap).join('')),
		snake_case: mapLines(input, (ws) => ws.map((w) => w.toLowerCase()).join('_')),
		'kebab-case': mapLines(input, (ws) => ws.map((w) => w.toLowerCase()).join('-')),
		CONSTANT_CASE: mapLines(input, (ws) => ws.map((w) => w.toUpperCase()).join('_')),
		'Title Case': mapLines(input, (ws) => ws.map(cap).join(' ')),
		'Sentence case': mapLines(input, (ws) =>
			ws.map((w, i) => (i === 0 ? cap(w) : w.toLowerCase())).join(' ')
		),
		lowercase: input.toLowerCase(),
		UPPERCASE: input.toUpperCase()
	};
}
