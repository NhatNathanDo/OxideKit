import { describe, expect, it } from 'vitest';
import { buildGitignore } from './engine';

describe('gitignore-generator engine', () => {
	it('combines selected templates and deduplicates overlapping rules', () => {
		const out = buildGitignore(['node', 'sveltekit', 'java'], '*.log');
		expect(out).toContain('# === Node.js ===');
		expect(out).toContain('.svelte-kit/');
		expect(out).toContain('*.log');
		// build/ appears in both node and java, should only appear once
		expect(out.match(/^build\/$/gm)).toHaveLength(1);
	});
});
