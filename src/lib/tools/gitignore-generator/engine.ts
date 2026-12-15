export interface GitignoreTemplate {
	id: string;
	label: string;
	category: 'Language' | 'Framework' | 'OS' | 'IDE' | 'Infra';
	lines: string[];
}

export const GITIGNORE_TEMPLATES: GitignoreTemplate[] = [
	{
		id: 'node',
		label: 'Node.js',
		category: 'Language',
		lines: [
			'node_modules/',
			'npm-debug.log*',
			'yarn-debug.log*',
			'pnpm-debug.log*',
			'.pnpm-store/',
			'dist/',
			'build/',
			'coverage/',
			'.env',
			'.env.local',
			'.env.*.local'
		]
	},
	{
		id: 'sveltekit',
		label: 'SvelteKit / Vite',
		category: 'Framework',
		lines: [
			'.svelte-kit/',
			'.vercel/',
			'.netlify/',
			'vite.config.js.timestamp-*',
			'vite.config.ts.timestamp-*'
		]
	},
	{
		id: 'nextjs',
		label: 'Next.js',
		category: 'Framework',
		lines: ['.next/', 'out/', 'next-env.d.ts']
	},
	{
		id: 'python',
		label: 'Python',
		category: 'Language',
		lines: [
			'__pycache__/',
			'*.py[cod]',
			'*$py.class',
			'.venv/',
			'venv/',
			'env/',
			'.pytest_cache/',
			'.mypy_cache/',
			'.ruff_cache/',
			'*.egg-info/'
		]
	},
	{
		id: 'go',
		label: 'Go',
		category: 'Language',
		lines: ['*.exe', '*.exe~', '*.dll', '*.so', '*.dylib', '*.test', '*.out', 'vendor/']
	},
	{
		id: 'rust',
		label: 'Rust',
		category: 'Language',
		lines: ['target/', '**/*.rs.bk', '*.pdb']
	},
	{
		id: 'java',
		label: 'Java / Maven / Gradle',
		category: 'Language',
		lines: ['target/', '.gradle/', 'build/', '*.class', '*.jar', '*.war', '*.ear']
	},
	{
		id: 'docker',
		label: 'Docker',
		category: 'Infra',
		lines: ['.docker/', 'docker-compose.override.yml']
	},
	{
		id: 'macos',
		label: 'macOS',
		category: 'OS',
		lines: ['.DS_Store', '.AppleDouble', '.LSOverride', '._*', '.Spotlight-V100', '.Trashes']
	},
	{
		id: 'windows',
		label: 'Windows',
		category: 'OS',
		lines: ['Thumbs.db', 'ehthumbs.db', 'Desktop.ini', '$RECYCLE.BIN/']
	},
	{
		id: 'vscode',
		label: 'VS Code',
		category: 'IDE',
		lines: [
			'.vscode/*',
			'!.vscode/settings.json',
			'!.vscode/tasks.json',
			'!.vscode/extensions.json',
			'*.code-workspace'
		]
	},
	{
		id: 'jetbrains',
		label: 'JetBrains',
		category: 'IDE',
		lines: ['.idea/', '*.iml', '*.ipr', '*.iws', 'out/']
	}
];

export function buildGitignore(selectedIds: string[], customLines = ''): string {
	const selectedSet = new Set(selectedIds);
	const seen = new Set<string>();
	const sections: string[] = [];

	for (const tpl of GITIGNORE_TEMPLATES) {
		if (!selectedSet.has(tpl.id)) continue;
		const unique = tpl.lines.filter((line) => {
			if (seen.has(line)) return false;
			seen.add(line);
			return true;
		});
		if (unique.length > 0) {
			sections.push(`# === ${tpl.label} ===\n${unique.join('\n')}`);
		}
	}

	const extra = customLines
		.split(/\r?\n/)
		.map((l) => l.trim())
		.filter((l) => l && !seen.has(l));
	if (extra.length > 0) {
		sections.push(`# === Custom ===\n${extra.join('\n')}`);
	}

	return sections.join('\n\n');
}
