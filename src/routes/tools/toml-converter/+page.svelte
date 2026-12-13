<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { convertConfigFormat, type ConfigFormat } from '#lib/tools/toml-converter/engine';
	import { ArrowLeftRight, Check, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('toml-converter')!;

	const SAMPLE_TOML = `[package]
name = "oxidekit"
version = "1.0.0"
edition = "2024"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
tokio = { version = "1", features = ["full"] }`;

	const FORMAT_OPTS = [
		{ value: 'toml', label: 'TOML' },
		{ value: 'json', label: 'JSON' },
		{ value: 'yaml', label: 'YAML' }
	];

	let fromFmt = $state<ConfigFormat>('toml');
	let toFmt = $state<ConfigFormat>('json');
	let input = $state(loadDraft('toml-converter', SAMPLE_TOML));
	$effect(() => saveDraft('toml-converter', input));

	const result = $derived(convertConfigFormat(input, fromFmt, toFmt));
	const output = $derived(result.ok ? result.value : '');

	function swap() {
		const prevFrom = fromFmt;
		fromFmt = toFmt;
		toFmt = prevFrom;
		if (output) input = output;
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-5 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<UiSelect bind:value={fromFmt} options={FORMAT_OPTS} ariaLabel="Source format" />
			<UiTooltip text="Swap formats">
				<button type="button" onclick={swap} aria-label="Swap formats" class="wb-icon-btn">
					<ArrowLeftRight class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
			<UiSelect bind:value={toFmt} options={FORMAT_OPTS} ariaLabel="Target format" />
		</div>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={() => {
					fromFmt = 'toml';
					toFmt = 'json';
					input = SAMPLE_TOML;
				}}
				class="wb-btn"
			>
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<CopyButton text={output} variant="primary" />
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
		<WorkbenchCard title="Source ({fromFmt.toUpperCase()})" label={fromFmt.toUpperCase()} showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Source input"
				placeholder="Paste {fromFmt.toUpperCase()} here..."
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="text-rose-500">{result.error}</span>
				{:else if input.trim()}
					<span class="inline-flex items-center gap-1 text-emerald-500">
						<Check class="h-3.5 w-3.5" /> Valid {fromFmt.toUpperCase()}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Waiting for input</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="Output ({toFmt.toUpperCase()})" label={toFmt.toUpperCase()}>
			{#snippet actions()}
				<CopyButton text={output} variant="ghost" />
			{/snippet}
			<textarea
				readonly
				value={output}
				aria-label="Converted output"
				placeholder="Converted {toFmt.toUpperCase()} appears here..."
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
