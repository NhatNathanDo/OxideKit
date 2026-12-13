<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { renderMarkdownSafe } from '#lib/tools/markdown-preview/engine';
	import { Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('markdown-preview')!;

	let input = $state(
		loadDraft(
			'markdown-preview',
			'# OxideKit Markdown\n\nWrite **clean** documentation with `inline code` and lists:\n\n- 100% client-side\n- Strict HTML escaping (XSS-safe)\n\n```\nnpm run dev\n```\n\n> Tip: Copy the sanitized HTML output directly from the toolbar.'
		)
	);
	$effect(() => saveDraft('markdown-preview', input));

	const safeHtml = $derived(renderMarkdownSafe(input));
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex items-center justify-end gap-1.5">
		<CopyButton text={safeHtml} label="Copy HTML" variant="primary" />
		<UiTooltip text="Clear">
			<button
				type="button"
				disabled={!input}
				aria-label="Clear"
				onclick={() => (input = '')}
				class="wb-icon-btn"
			>
				<Trash2 class="h-3.5 w-3.5" />
			</button>
		</UiTooltip>
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Markdown" label="MD" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Markdown input"
				placeholder="Write Markdown..."
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>

		<WorkbenchCard title="Rendered Preview" label="HTML">
			{#snippet actions()}<CopyButton text={safeHtml} label="Copy HTML" variant="ghost" />{/snippet}
			<div class="md-preview min-h-[420px] flex-1 overflow-auto p-5 text-sm leading-relaxed">
				<!-- eslint-disable-next-line svelte/no-at-html-tags -->
				{@html safeHtml}
			</div>
		</WorkbenchCard>
	</div>
</ToolPageShell>

<style>
	.md-preview :global(h1) {
		font-size: 1.4rem;
		font-weight: 600;
		margin-bottom: 0.75rem;
	}
	.md-preview :global(h2) {
		font-size: 1.15rem;
		font-weight: 600;
		margin: 1rem 0 0.5rem;
	}
	.md-preview :global(h3) {
		font-size: 1rem;
		font-weight: 600;
		margin: 0.75rem 0 0.4rem;
	}
	.md-preview :global(p) {
		margin-bottom: 0.75rem;
		color: var(--text-secondary);
	}
	.md-preview :global(ul) {
		list-style: disc;
		padding-left: 1.25rem;
		margin-bottom: 0.75rem;
		color: var(--text-secondary);
	}
	.md-preview :global(code) {
		font-family: var(--font-mono);
		font-size: 0.8em;
		background: var(--bg-elevated);
		padding: 0.1rem 0.3rem;
		border-radius: 0.25rem;
	}
	.md-preview :global(pre) {
		background: var(--bg-surface);
		border: 1px solid var(--border-hairline);
		border-radius: 0.5rem;
		padding: 0.75rem;
		margin-bottom: 0.75rem;
		overflow-x: auto;
	}
	.md-preview :global(pre code) {
		background: transparent;
		padding: 0;
	}
	.md-preview :global(blockquote) {
		border-left: 2px solid var(--border-strong);
		padding-left: 0.75rem;
		color: var(--text-muted);
		margin-bottom: 0.75rem;
	}
	.md-preview :global(a) {
		color: #38bdf8;
		text-decoration: underline;
	}
</style>
