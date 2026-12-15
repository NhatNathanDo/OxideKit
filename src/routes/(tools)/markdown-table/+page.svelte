<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { buildMarkdownTable, type ColumnAlign } from '#lib/tools/markdown-table/engine';
	import { AlertCircle } from '@lucide/svelte';

	const tool = getToolBySlug('markdown-table')!;

	let input = $state(
		'Tool,Category,Client-Side\nJSON Formatter,JSON & Data,Yes\nJWT Decoder,Security & Auth,Yes\nRegex Tester,Text & AI,Yes'
	);
	let delimiter = $state('auto');
	let compact = $state(false);
	let defaultAlign = $state('left');

	const result = $derived(
		buildMarkdownTable(input, {
			delimiter: delimiter as 'auto' | ',' | '\t' | '|',
			compact,
			alignments: Array.from({ length: 12 }, () => defaultAlign as ColumnAlign)
		})
	);
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-3">
			<UiSelect
				bind:value={delimiter}
				ariaLabel="Delimiter"
				options={[
					{ value: 'auto', label: 'Auto detect' },
					{ value: ',', label: 'CSV (,)' },
					{ value: '\t', label: 'TSV (Tab)' },
					{ value: '|', label: 'Pipe (|)' }
				]}
			/>
			<UiSelect
				bind:value={defaultAlign}
				ariaLabel="Alignment"
				options={[
					{ value: 'left', label: 'Align Left' },
					{ value: 'center', label: 'Align Center' },
					{ value: 'right', label: 'Align Right' }
				]}
			/>
			<UiSwitch bind:checked={compact} label="Compact" />
		</div>
		<CopyButton text={result.ok ? result.value.markdown : ''} variant="primary" />
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard title="CSV / TSV / Pipe Rows" label="INPUT" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Delimited input"
				class="code-editor min-h-[360px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="inline-flex items-center gap-1 text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{result.error}
					</span>
				{:else}
					<span class="font-mono text-[11px] text-[var(--text-muted)]">
						{result.value.columns} cols × {result.value.rows} rows
					</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="Markdown Table" label="MARKDOWN">
			{#snippet actions()}
				<CopyButton text={result.ok ? result.value.markdown : ''} variant="ghost" />
			{/snippet}
			<textarea
				readonly
				value={result.ok ? result.value.markdown : ''}
				spellcheck="false"
				aria-label="Markdown table output"
				class="code-editor min-h-[360px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
