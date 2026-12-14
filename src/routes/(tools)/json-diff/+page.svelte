<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { compareJson } from '#lib/tools/json-diff/engine';
	import { AlertCircle, Check, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('json-diff')!;

	let left = $state(loadDraft('json-diff:left'));
	let right = $state(loadDraft('json-diff:right'));
	$effect(() => saveDraft('json-diff:left', left));
	$effect(() => saveDraft('json-diff:right', right));
	let ignoreKeyOrder = $state(true);

	const result = $derived(compareJson(left, right, { ignoreKeyOrder }));

	function loadSample() {
		left = JSON.stringify(
			{ service: 'billing', timeoutMs: 3000, retries: 2, flags: { dark: true } },
			null,
			2
		);
		right = JSON.stringify(
			{ flags: { dark: true, beta: true }, service: 'billing', timeoutMs: 5000 },
			null,
			2
		);
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<UiSwitch bind:checked={ignoreKeyOrder} label="Ignore key order" />
		<div class="flex items-center gap-1.5">
			<button type="button" onclick={loadSample} class="wb-btn">
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<UiTooltip text="Clear">
				<button
					type="button"
					disabled={!left && !right}
					aria-label="Clear"
					onclick={() => {
						left = '';
						right = '';
					}}
					class="wb-icon-btn"
				>
					<Trash2 class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
		</div>
	</div>

	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Original JSON" label="LEFT" showIcon>
			<textarea
				bind:value={left}
				spellcheck="false"
				aria-label="Original JSON"
				placeholder="Paste original JSON..."
				class="code-editor h-48 w-full resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
		<WorkbenchCard title="Modified JSON" label="RIGHT" showIcon>
			<textarea
				bind:value={right}
				spellcheck="false"
				aria-label="Modified JSON"
				placeholder="Paste modified JSON..."
				class="code-editor h-48 w-full resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>

	<div class="mt-5">
		<WorkbenchCard title="Visual Diff" label="DIFF">
			{#snippet actions()}
				{#if result.ok && !result.value.identical}
					<span class="font-mono text-[11px] text-emerald-500">+{result.value.addedCount}</span>
					<span class="font-mono text-[11px] text-rose-500">-{result.value.removedCount}</span>
				{/if}
			{/snippet}

			{#if !result.ok}
				<div class="flex items-center gap-2 p-4 font-mono text-xs text-rose-500">
					<AlertCircle class="h-4 w-4 shrink-0" /><span>{result.error}</span>
				</div>
			{:else if !left.trim() && !right.trim()}
				<div class="py-10 text-center text-xs text-[var(--text-muted)]">
					Paste two JSON documents above to compare.
				</div>
			{:else if result.value.identical}
				<div class="flex items-center gap-2 p-4 text-xs text-emerald-500">
					<Check class="h-4 w-4" /><span>Identical — no differences found.</span>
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
