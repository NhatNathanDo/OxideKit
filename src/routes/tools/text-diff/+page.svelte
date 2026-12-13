<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { compareText } from '#lib/tools/text-diff/engine';
	import { Check, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('text-diff')!;

	let original = $state(loadDraft('text-diff:left'));
	let modified = $state(loadDraft('text-diff:right'));
	$effect(() => saveDraft('text-diff:left', original));
	$effect(() => saveDraft('text-diff:right', modified));
	let ignoreWhitespace = $state(false);
	let ignoreCase = $state(false);

	const result = $derived(compareText(original, modified, { ignoreWhitespace, ignoreCase }));

	function loadSample() {
		original = 'PORT=3000\nNODE_ENV=development\nLOG_LEVEL=debug\nCACHE_TTL=60\n';
		modified = 'PORT=8080\nNODE_ENV=production\nLOG_LEVEL=info\nCACHE_TTL=60\nMETRICS=true\n';
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<UiSwitch bind:checked={ignoreWhitespace} label="Ignore whitespace" />
			<UiSwitch bind:checked={ignoreCase} label="Ignore case" />
		</div>
		<div class="flex items-center gap-1.5">
			<button type="button" onclick={loadSample} class="wb-btn">
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<UiTooltip text="Clear">
				<button
					type="button"
					disabled={!original && !modified}
					aria-label="Clear"
					onclick={() => {
						original = '';
						modified = '';
					}}
					class="wb-icon-btn"
				>
					<Trash2 class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
		</div>
	</div>

	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Original" label="LEFT" showIcon>
			<textarea
				bind:value={original}
				spellcheck="false"
				aria-label="Original text"
				placeholder="Paste original text..."
				class="code-editor h-48 w-full resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
		<WorkbenchCard title="Modified" label="RIGHT" showIcon>
			<textarea
				bind:value={modified}
				spellcheck="false"
				aria-label="Modified text"
				placeholder="Paste modified text..."
				class="code-editor h-48 w-full resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>

	<div class="mt-5">
		<WorkbenchCard title="Line Diff" label="DIFF">
			{#snippet actions()}
				{#if result.ok && !result.value.identical}
					<span class="font-mono text-[11px] text-emerald-500">+{result.value.addedCount}</span>
					<span class="font-mono text-[11px] text-rose-500">-{result.value.removedCount}</span>
				{/if}
			{/snippet}

			{#if !result.ok}
				<div class="p-4 text-xs text-rose-500">{result.error}</div>
			{:else if !original && !modified}
				<div class="py-10 text-center text-xs text-[var(--text-muted)]">
					Paste original and modified text above.
				</div>
			{:else if result.value.identical}
				<div class="flex items-center gap-2 p-4 text-xs text-emerald-500">
					<Check class="h-4 w-4" /><span>Identical — no differences.</span>
				</div>
			{:else}
				<div class="code-editor max-h-[360px] overflow-auto py-1">
					{#each result.value.lines as line, i (i)}
						<div
							class="flex px-3 py-0.5 {line.type === 'added'
								? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
								: line.type === 'removed'
									? 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
									: 'text-[var(--text-secondary)]'}"
						>
							<span class="w-9 shrink-0 pr-2 text-right text-[var(--text-muted)] select-none">
								{line.leftLine ?? ''}
							</span>
							<span class="w-9 shrink-0 pr-2 text-right text-[var(--text-muted)] select-none">
								{line.rightLine ?? ''}
							</span>
							<span class="w-4 shrink-0 font-bold select-none">
								{line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
							</span>
							<span class="whitespace-pre">{line.value}</span>
						</div>
					{/each}
				</div>
			{/if}
		</WorkbenchCard>
	</div>
</ToolPageShell>
