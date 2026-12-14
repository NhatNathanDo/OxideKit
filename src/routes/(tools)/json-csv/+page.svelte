<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { csvToJson, jsonToCsv, type CsvDelimiter } from '#lib/tools/json-csv/engine';
	import { downloadTextFile } from '#lib/utils/file';
	import { AlertCircle, ArrowLeftRight, Download, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('json-csv')!;

	let input = $state(loadDraft('json-csv'));
	$effect(() => saveDraft('json-csv', input));
	let direction = $state('json-to-csv');
	let delimiter = $state(',');
	let flatten = $state(true);
	let includeHeader = $state(true);

	const delimVal = $derived((delimiter === 'tab' ? '\t' : delimiter) as CsvDelimiter);
	const result = $derived(
		direction === 'json-to-csv'
			? jsonToCsv(input, { delimiter: delimVal, flatten, includeHeader })
			: csvToJson(input, { delimiter: delimVal, hasHeader: includeHeader })
	);

	function swap() {
		if (!result.ok || !result.value) return;
		input = result.value;
		direction = direction === 'json-to-csv' ? 'csv-to-json' : 'json-to-csv';
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<UiTabs
				bind:value={direction}
				items={[
					{ value: 'json-to-csv', label: 'JSON → CSV' },
					{ value: 'csv-to-json', label: 'CSV → JSON' }
				]}
			/>
			<UiSelect
				bind:value={delimiter}
				ariaLabel="Delimiter"
				options={[
					{ value: ',', label: 'Comma (,)' },
					{ value: ';', label: 'Semicolon (;)' },
					{ value: 'tab', label: 'Tab (TSV)' }
				]}
			/>
			<UiSwitch bind:checked={includeHeader} label="Header" />
			{#if direction === 'json-to-csv'}
				<UiSwitch bind:checked={flatten} label="Flatten" />
			{/if}
		</div>
		<div class="flex flex-wrap items-center gap-1.5">
			<button
				type="button"
				onclick={() =>
					(input =
						direction === 'json-to-csv'
							? JSON.stringify(
									[
										{ id: 1, user: { name: 'Maya Chen' }, role: 'Backend' },
										{ id: 2, user: { name: 'Liam, Jr.' }, role: 'Full-Stack' }
									],
									null,
									2
								)
							: 'id,user.name,role\n1,Maya Chen,Backend\n2,"Liam, Jr.",Full-Stack')}
				class="wb-btn"
			>
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<UiTooltip text="Swap">
				<button
					type="button"
					disabled={!result.ok || !result.value}
					aria-label="Swap"
					onclick={swap}
					class="wb-icon-btn"
				>
					<ArrowLeftRight class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
			<UiTooltip text="Download">
				<button
					type="button"
					disabled={!result.ok || !result.value}
					aria-label="Download"
					onclick={() =>
						result.ok &&
						downloadTextFile(
							result.value,
							direction === 'json-to-csv' ? 'export.csv' : 'converted.json'
						)}
					class="wb-icon-btn"
				>
					<Download class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
			<CopyButton text={result.ok ? result.value : ''} variant="primary" />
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
		<WorkbenchCard
			title={direction === 'json-to-csv' ? 'JSON Array' : 'CSV Input'}
			label={direction === 'json-to-csv' ? 'JSON' : 'CSV'}
			showIcon
		>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Source"
				placeholder="Paste source..."
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="inline-flex items-center gap-1 font-mono text-rose-500">
						<AlertCircle class="h-3.5 w-3.5 shrink-0" />{result.error}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">RFC 4180 compliant</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard
			title={direction === 'json-to-csv' ? 'CSV Output' : 'JSON Output'}
			label={direction === 'json-to-csv' ? 'CSV' : 'JSON'}
		>
			{#snippet actions()}<CopyButton
					text={result.ok ? result.value : ''}
					variant="ghost"
				/>{/snippet}
			<textarea
				readonly
				value={result.ok ? result.value : ''}
				spellcheck="false"
				aria-label="Output"
				placeholder="Output..."
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
