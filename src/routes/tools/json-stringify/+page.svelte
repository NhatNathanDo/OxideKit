<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { parseUnescape, stringifyEscape } from '#lib/tools/json-stringify/engine';
	import { AlertCircle, ArrowLeftRight, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('json-stringify')!;

	let input = $state(loadDraft('json-stringify'));
	$effect(() => saveDraft('json-stringify', input));
	let mode = $state('stringify');
	let wrapQuotes = $state(true);

	const result = $derived(
		mode === 'stringify' ? stringifyEscape(input, wrapQuotes) : parseUnescape(input)
	);

	function swap() {
		if (!result.ok || !result.value) return;
		input = result.value;
		mode = mode === 'stringify' ? 'parse' : 'stringify';
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<UiTabs
				bind:value={mode}
				items={[
					{ value: 'stringify', label: 'Stringify' },
					{ value: 'parse', label: 'Unescape' }
				]}
			/>
			{#if mode === 'stringify'}
				<UiSwitch bind:checked={wrapQuotes} label="Outer quotes" />
			{/if}
		</div>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={() =>
					(input =
						mode === 'stringify'
							? '{"msg":"Hello \\"DevSpace\\"","ok":true}'
							: '"{\\"msg\\":\\"Hello DevSpace\\",\\"ok\\":true}"')}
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
			title={mode === 'stringify' ? 'Raw Input' : 'Escaped Literal'}
			label="INPUT"
			showIcon
		>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Input"
				placeholder="Paste input..."
				class="code-editor min-h-[400px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="inline-flex items-center gap-1 font-mono text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{result.error}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Ready</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard
			title={mode === 'stringify' ? 'Stringified Output' : 'Unescaped Output'}
			label="OUTPUT"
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
				class="code-editor min-h-[400px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
