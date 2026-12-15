<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import {
		generateMockDataset,
		type MockExportFormat,
		type MockFieldSpec,
		type MockFieldType
	} from '#lib/tools/mock-data-generator/engine';
	import { downloadTextFile } from '#lib/utils/file';
	import { Download, Plus, RefreshCw, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('mock-data-generator')!;

	let fields = $state<MockFieldSpec[]>([
		{ name: 'id', type: 'uuid' },
		{ name: 'full_name', type: 'name' },
		{ name: 'email', type: 'email' },
		{ name: 'city', type: 'city' },
		{ name: 'active', type: 'boolean' }
	]);
	let count = $state('10');
	let format = $state('json');
	let tableName = $state('users');
	let nonce = $state(0);

	const FIELD_TYPES: Array<{ value: MockFieldType; label: string }> = [
		{ value: 'uuid', label: 'UUID' },
		{ value: 'name', label: 'Full Name' },
		{ value: 'email', label: 'Email' },
		{ value: 'phone', label: 'Phone' },
		{ value: 'date', label: 'Date (ISO)' },
		{ value: 'boolean', label: 'Boolean' },
		{ value: 'number', label: 'Number' },
		{ value: 'city', label: 'City' },
		{ value: 'url', label: 'URL' }
	];

	const result = $derived.by(() => {
		void nonce;
		return generateMockDataset(fields, Number(count), format as MockExportFormat, tableName);
	});

	function addField() {
		fields = [...fields, { name: `col_${fields.length + 1}`, type: 'number' }];
	}

	function removeField(idx: number) {
		fields = fields.filter((_, i) => i !== idx);
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<UiTabs
				bind:value={format}
				items={[
					{ value: 'json', label: 'JSON' },
					{ value: 'csv', label: 'CSV' },
					{ value: 'sql', label: 'SQL INSERT' }
				]}
			/>
			<UiSelect
				bind:value={count}
				ariaLabel="Row count"
				options={[
					{ value: '5', label: '5 rows' },
					{ value: '10', label: '10 rows' },
					{ value: '25', label: '25 rows' },
					{ value: '50', label: '50 rows' },
					{ value: '100', label: '100 rows' }
				]}
			/>
			{#if format === 'sql'}
				<input
					bind:value={tableName}
					type="text"
					aria-label="SQL table name"
					placeholder="Table name"
					class="wb-input code-editor h-8 w-32 rounded-lg px-2.5 text-xs"
				/>
			{/if}
		</div>

		<div class="flex items-center gap-1.5">
			<button type="button" onclick={() => nonce++} class="wb-btn">
				<RefreshCw class="h-3.5 w-3.5" /><span>Regenerate</span>
			</button>
			<button
				type="button"
				disabled={!result.ok}
				onclick={() =>
					result.ok &&
					downloadTextFile(result.value, `mock.${format === 'sql' ? 'sql' : format}`, 'text/plain')}
				class="wb-icon-btn"
				aria-label="Download"
			>
				<Download class="h-3.5 w-3.5" />
			</button>
			<CopyButton text={result.ok ? result.value : ''} variant="primary" />
		</div>
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-3">
		<WorkbenchCard title="Schema Columns" label="{fields.length} FIELDS" showIcon>
			<div class="space-y-2 p-3">
				{#each fields as field, idx (idx)}
					<div class="flex items-center gap-2">
						<input
							bind:value={field.name}
							type="text"
							aria-label="Field name"
							placeholder="Column name"
							class="wb-input code-editor h-8 min-w-0 flex-1 rounded-lg px-2.5 text-xs"
						/>
						<UiSelect
							bind:value={field.type}
							ariaLabel="Field type"
							minWidth="min-w-[110px]"
							options={FIELD_TYPES}
						/>
						<button
							type="button"
							onclick={() => removeField(idx)}
							aria-label="Remove field"
							class="wb-icon-btn h-8 w-8 shrink-0"
						>
							<Trash2 class="h-3.5 w-3.5" />
						</button>
					</div>
				{/each}
				<button type="button" onclick={addField} class="wb-btn w-full">
					<Plus class="h-3.5 w-3.5" /><span>Add Column</span>
				</button>
			</div>
		</WorkbenchCard>

		<div class="lg:col-span-2">
			<WorkbenchCard title="Generated Dataset" label={format.toUpperCase()}>
				{#snippet actions()}
					<CopyButton text={result.ok ? result.value : ''} variant="ghost" />
				{/snippet}
				<textarea
					readonly
					value={result.ok ? result.value : result.error}
					spellcheck="false"
					aria-label="Generated mock data"
					class="code-editor min-h-[400px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none"
				></textarea>
			</WorkbenchCard>
		</div>
	</div>
</ToolPageShell>
