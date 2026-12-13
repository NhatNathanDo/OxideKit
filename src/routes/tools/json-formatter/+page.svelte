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
	import { formatJson, minifyJson, type JsonIndent } from '#lib/tools/json-formatter/engine';
	import { formatBytes } from '#lib/tools/types';
	import { downloadTextFile, readUploadedTextFile } from '#lib/utils/file';
	import { AlertCircle, Check, Download, FileCode2, Trash2, Upload } from '@lucide/svelte';

	const tool = getToolBySlug('json-formatter')!;

	let input = $state(loadDraft('json-formatter'));
	$effect(() => saveDraft('json-formatter', input));
	let mode = $state('format');
	let indent = $state('2');
	let sortKeys = $state(false);
	let uploadError = $state('');
	let fileInput: HTMLInputElement | undefined = $state();

	const SAMPLE_JSON = `{"service":"oxidekit","version":"1.0","local":true,"tools":["json","jwt","regex"],"limits":{"softMB":2,"hardMB":10}}`;

	const result = $derived(
		mode === 'format'
			? formatJson(input, { indent: indent as JsonIndent, sortKeys })
			: minifyJson(input)
	);

	async function handleFileUpload(event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		const file = target.files?.[0];
		if (!file) return;
		uploadError = '';
		const res = await readUploadedTextFile(file);
		if (res.ok) input = res.text;
		else uploadError = res.error;
		target.value = '';
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<UiTabs
				bind:value={mode}
				items={[
					{ value: 'format', label: 'Format' },
					{ value: 'minify', label: 'Minify' }
				]}
			/>
			{#if mode === 'format'}
				<UiSelect
					bind:value={indent}
					ariaLabel="Indentation"
					options={[
						{ value: '2', label: '2 spaces' },
						{ value: '4', label: '4 spaces' },
						{ value: 'tab', label: 'Tabs' }
					]}
				/>
				<UiSwitch bind:checked={sortKeys} label="Sort keys" />
			{/if}
		</div>

		<div class="flex flex-wrap items-center gap-1.5">
			<input
				bind:this={fileInput}
				type="file"
				accept=".json,.txt"
				onchange={handleFileUpload}
				class="hidden"
			/>
			<button type="button" onclick={() => (input = SAMPLE_JSON)} class="wb-btn">
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<UiTooltip text="Upload .json">
				<button
					type="button"
					onclick={() => fileInput?.click()}
					aria-label="Upload JSON"
					class="wb-icon-btn"
				>
					<Upload class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
			<UiTooltip text="Download">
				<button
					type="button"
					disabled={!result.ok || !result.value}
					aria-label="Download JSON"
					onclick={() =>
						result.ok &&
						downloadTextFile(
							result.value,
							mode === 'minify' ? 'minified.json' : 'formatted.json',
							'application/json'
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
					onclick={() => {
						input = '';
						uploadError = '';
					}}
					class="wb-icon-btn"
				>
					<Trash2 class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
		</div>
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Input JSON" label="JSON" showIcon>
			<textarea
				id="json-in"
				bind:value={input}
				spellcheck="false"
				aria-label="Input JSON"
				placeholder={'Paste JSON here, e.g. {"hello":"world"}'}
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-3.5 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if uploadError}
					<span class="inline-flex items-center gap-1 text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{uploadError}
					</span>
				{:else if input.trim() && !result.ok}
					<span class="inline-flex items-center gap-1 font-mono text-rose-500">
						<AlertCircle class="h-3.5 w-3.5 shrink-0" />
						{#if result.line}Line {result.line}, Col {result.column}:
						{/if}{result.error}
					</span>
				{:else if input.trim() && result.ok && result.meta}
					<span class="inline-flex items-center gap-1 text-emerald-500">
						<Check class="h-3.5 w-3.5" />Valid JSON
					</span>
					<span class="font-mono text-[11px] text-[var(--text-muted)]">
						{formatBytes(result.meta.inputBytes)}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Waiting for JSON input</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title={mode === 'format' ? 'Formatted Output' : 'Minified Output'} label="JSON">
			{#snippet actions()}
				<CopyButton text={result.ok ? result.value : ''} variant="ghost" />
			{/snippet}
			<textarea
				id="json-out"
				readonly
				value={result.ok ? result.value : ''}
				spellcheck="false"
				aria-label="Output JSON"
				placeholder="Formatted output..."
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-3.5 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if input.trim() && result.ok && result.meta}
					<span class="text-[var(--text-muted)]">
						{mode === 'format' ? 'Pretty printed' : 'Minified'}
					</span>
					<span class="font-mono text-[11px] text-[var(--text-muted)]">
						{formatBytes(result.meta.outputBytes)}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Ready</span>
				{/if}
			{/snippet}
		</WorkbenchCard>
	</div>
</ToolPageShell>
