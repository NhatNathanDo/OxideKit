<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { formatXml, minifyXml } from '#lib/tools/xml-formatter/engine';
	import { AlertCircle, Check, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('xml-formatter')!;

	let input = $state(loadDraft('xml-formatter'));
	let mode = $state('format');
	let indent = $state('2');

	$effect(() => saveDraft('xml-formatter', input));

	const indentNum: 2 | 4 = $derived(indent === '4' ? 4 : 2);
	const result = $derived(mode === 'format' ? formatXml(input, indentNum) : minifyXml(input));
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex items-center gap-2">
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
					ariaLabel="Indent"
					options={[
						{ value: '2', label: '2 spaces' },
						{ value: '4', label: '4 spaces' }
					]}
				/>
			{/if}
		</div>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={() =>
					(input =
						'<?xml version="1.0" encoding="UTF-8"?><project><name>DevSpace</name><dependencies><dependency><artifactId>svelte</artifactId></dependency></dependencies></project>')}
				class="wb-btn"
			>
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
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
		<WorkbenchCard title="Input XML" label="XML" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Input XML"
				placeholder="Paste raw XML..."
				class="code-editor min-h-[400px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if input.trim() && !result.ok}
					<span class="inline-flex items-center gap-1 font-mono text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{result.error}
					</span>
				{:else if input.trim() && result.ok}
					<span class="inline-flex items-center gap-1 text-emerald-500">
						<Check class="h-3.5 w-3.5" />Well-formed XML
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Waiting for XML</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title={mode === 'format' ? 'Formatted XML' : 'Minified XML'} label="XML">
			{#snippet actions()}<CopyButton
					text={result.ok ? result.value : ''}
					variant="ghost"
				/>{/snippet}
			<textarea
				readonly
				value={result.ok ? result.value : ''}
				spellcheck="false"
				aria-label="Output XML"
				placeholder="Output..."
				class="code-editor min-h-[400px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
