<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { convertDataToSqlAndMarkdown, type SqlDialect } from '#lib/tools/data-to-sql/engine';
	import { Check, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('data-to-sql')!;

	const SAMPLE = JSON.stringify(
		[
			{ id: 1, handle: 'maya', role: 'backend', active: true },
			{ id: 2, handle: 'liam', role: 'devops', active: true },
			{ id: 3, handle: 'linh', role: 'frontend', active: false }
		],
		null,
		2
	);

	let input = $state(loadDraft('data-to-sql', SAMPLE));
	let tableName = $state('developers');
	let dialect = $state<SqlDialect>('postgres');
	let batchInsert = $state(true);
	let outputTab = $state<'sql' | 'markdown'>('sql');
	$effect(() => saveDraft('data-to-sql', input));

	const result = $derived(convertDataToSqlAndMarkdown(input, { tableName, dialect, batchInsert }));
	const data = $derived(result.ok ? result.value : null);
	const activeOutput = $derived(data ? (outputTab === 'sql' ? data.sql : data.markdown) : '');
</script>

<ToolPageShell {tool}>
	<div class="mb-5 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2.5">
			<UiTabs
				bind:value={outputTab}
				items={[
					{ value: 'sql', label: 'SQL INSERT' },
					{ value: 'markdown', label: 'Markdown Table' }
				]}
			/>
			{#if outputTab === 'sql'}
				<input
					bind:value={tableName}
					type="text"
					aria-label="SQL table name"
					placeholder="table_name"
					class="wb-input h-8 w-32 rounded-lg px-2.5 font-mono text-xs"
				/>
				<UiSelect
					bind:value={dialect}
					ariaLabel="SQL dialect"
					options={[
						{ value: 'postgres', label: 'PostgreSQL' },
						{ value: 'mysql', label: 'MySQL' },
						{ value: 'sqlite', label: 'SQLite' }
					]}
				/>
				<UiSwitch bind:checked={batchInsert} label="Batch VALUES" />
			{/if}
		</div>

		<div class="flex items-center gap-1.5">
			<button type="button" onclick={() => (input = SAMPLE)} class="wb-btn">
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<CopyButton text={activeOutput} variant="primary" />
			<UiTooltip text="Clear">
				<button
					type="button"
					onclick={() => (input = '')}
					aria-label="Clear input"
					class="wb-icon-btn"
				>
					<Trash2 class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
		</div>
	</div>

	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard title="JSON Array or CSV" label="INPUT" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="JSON array or CSV input"
				placeholder="Paste JSON array of objects or CSV with header row..."
				class="code-editor min-h-[400px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="text-rose-500">{result.error}</span>
				{:else if data && data.rowCount > 0}
					<span class="inline-flex items-center gap-1 text-emerald-500">
						<Check class="h-3.5 w-3.5" />
						{data.rowCount} rows · {data.columns.length} columns
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Accepts JSON array or CSV</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard
			title={outputTab === 'sql' ? `SQL (${dialect.toUpperCase()})` : 'Markdown Table'}
			label={outputTab.toUpperCase()}
		>
			{#snippet actions()}
				<CopyButton text={activeOutput} variant="ghost" />
			{/snippet}
			<textarea
				readonly
				value={activeOutput}
				aria-label="Generated output"
				class="code-editor min-h-[400px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
