const WORDS = [
	'lorem',
	'ipsum',
	'dolor',
	'sit',
	'amet',
	'consectetur',
	'adipiscing',
	'elit',
	'sed',
	'do',
	'eiusmod',
	'tempor',
	'incididunt',
	'ut',
	'labore',
	'et',
	'dolore',
	'magna',
	'aliqua',
	'enim',
	'ad',
	'minim',
	'veniam',
	'quis',
	'nostrud',
	'exercitation',
	'ullamco',
	'laboris',
	'nisi',
	'aliquip',
	'ex',
	'ea',
	'commodo',
	'consequat',
	'duis',
	'aute',
	'irure',
	'in',
	'reprehenderit',
	'voluptate',
	'velit',
	'esse',
	'cillum',
	'fugiat',
	'nulla',
	'pariatur',
	'excepteur',
	'sint',
	'occaecat',
	'cupidatat',
	'non',
	'proident',
	'sunt',
	'culpa',
	'qui',
	'officia',
	'deserunt'
];

const FIRST_NAMES = [
	'Maya',
	'Liam',
	'Priya',
	'Carlos',
	'Elena',
	'Kenji',
	'Nadia',
	'Noah',
	'Sofia',
	'Minh'
];
const LAST_NAMES = [
	'Chen',
	'Patel',
	'Nguyen',
	'Garcia',
	'Sato',
	'Kowalski',
	'Miller',
	'Silva',
	'Park',
	'Tran'
];
const ROLES = ['backend', 'frontend', 'fullstack', 'devops', 'qa', 'data'];

export type LoremMode = 'paragraphs' | 'sentences' | 'words' | 'mock-json';

function makeSentence(seed: number): string {
	const len = 10 + (seed % 7);
	const arr: string[] = [];
	for (let i = 0; i < len; i++) {
		arr.push(WORDS[(seed * 7 + i * 3) % WORDS.length]);
	}
	arr[0] = arr[0].charAt(0).toUpperCase() + arr[0].slice(1);
	return `${arr.join(' ')}.`;
}

export function generateLorem(mode: LoremMode, count: number, seed = 1): string {
	const safeCount = Math.max(1, Math.min(50, Math.floor(count)));

	if (mode === 'words') {
		const out: string[] = [];
		for (let i = 0; i < safeCount; i++) out.push(WORDS[(seed + i) % WORDS.length]);
		return out.join(' ');
	}

	if (mode === 'sentences') {
		return Array.from({ length: safeCount }, (_, i) => makeSentence(seed + i)).join(' ');
	}

	if (mode === 'mock-json') {
		const records = Array.from({ length: safeCount }, (_, i) => {
			const fn = FIRST_NAMES[(seed + i) % FIRST_NAMES.length];
			const ln = LAST_NAMES[(seed * 3 + i) % LAST_NAMES.length];
			return {
				id: i + 1,
				name: `${fn} ${ln}`,
				email: `${fn.toLowerCase()}.${ln.toLowerCase()}@example.dev`,
				role: ROLES[(seed + i) % ROLES.length],
				active: (seed + i) % 4 !== 0
			};
		});
		return JSON.stringify(records, null, 2);
	}

	return Array.from({ length: safeCount }, (_, p) =>
		Array.from({ length: 4 }, (_, s) => makeSentence(seed + p * 5 + s)).join(' ')
	).join('\n\n');
}
