<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { processLines, type LineSortOrder } from '#lib/tools/line-tools/engine';
	import { FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('line-tools')!;

	let input = $state(loadDraft('line-tools'));
	$effect(() => saveDraft('line-tools', input));
	let deduplicate = $state(true);
	let caseSensitive = $state(true);
	let trim = $state(true);
	let removeEmpty = $state(true);
	let sort = $state('natural');

	const result = $derived(
		processLines(input, {
			deduplicate,
			caseSensitive,
			trim,
			removeEmpty,
			sort: sort as LineSortOrder
		})
	);
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<UiSwitch bind:checked={deduplicate} label="Deduplicate" />
			<UiSwitch bind:checked={caseSensitive} label="Case sensitive" />
			<UiSwitch bind:checked={trim} label="Trim" />
			<UiSwitch bind:checked={removeEmpty} label="Remove blanks" />
			<UiSelect
				bind:value={sort}
				ariaLabel="Sort order"
				minWidth="min-w-[140px]"
				options={[
					{ value: 'none', label: 'Keep order' },
					{ value: 'natural', label: 'Natural (1, 2, 10)' },
					{ value: 'asc', label: 'A → Z' },
					{ value: 'desc', label: 'Z → A' },
					{ value: 'reverse', label: 'Reverse' }
				]}
			/>
		</div>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={() => (input = 'node-10\nnode-2\nnode-2\n\nnode-1\n  node-3  ')}
				class="wb-btn"
			>
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<CopyButton text={result.output} variant="primary" />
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
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Input Lines" label="{result.originalCount} LINES" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Input lines"
				placeholder="Paste lines..."
				class="code-editor min-h-[380px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>

		<WorkbenchCard
			title="Processed Output"
			label="{result.resultCount} LINES ({result.removedCount} REMOVED)"
		>
			{#snippet actions()}<CopyButton text={result.output} variant="ghost" />{/snippet}
			<textarea
				readonly
				value={result.output}
				spellcheck="false"
				aria-label="Output lines"
				placeholder="Output..."
				class="code-editor min-h-[380px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
