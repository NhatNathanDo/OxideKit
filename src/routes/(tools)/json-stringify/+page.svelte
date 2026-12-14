<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import JsonCodeEditor from '#lib/components/tools/JsonCodeEditor.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import type { CursorLineCol } from '#lib/tools/json-formatter/engine';
	import { parseUnescape, stringifyEscape } from '#lib/tools/json-stringify/engine';
	import { AlertCircle, ArrowLeftRight, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('json-stringify')!;

	let input = $state(loadDraft('json-stringify'));
	$effect(() => saveDraft('json-stringify', input));
	let mode = $state('stringify');
	let wrapQuotes = $state(true);
	let deepUnstringify = $state(true);
	let prettyJson = $state(true);

	let inCursor = $state<CursorLineCol>({ line: 1, column: 1 });
	let outCursor = $state<CursorLineCol>({ line: 1, column: 1 });

	const result = $derived(
		mode === 'stringify'
			? stringifyEscape(input, wrapQuotes)
			: parseUnescape(input, { deepUnstringify, prettyJson })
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
					{ value: 'stringify', label: 'Stringify / Escape' },
					{ value: 'parse', label: 'Unstringify / Unescape' }
				]}
			/>
			{#if mode === 'stringify'}
				<UiSwitch bind:checked={wrapQuotes} label="Outer quotes" />
			{:else}
				<UiSwitch bind:checked={deepUnstringify} label="Deep unstringify" />
				<UiSwitch bind:checked={prettyJson} label="Pretty JSON" />
			{/if}
		</div>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={() =>
					(input =
						mode === 'stringify'
							? '{"msg":"Hello \\"OxideKit\\"","url":"https://oxidekit.dev","ok":true}'
							: '{"content":"{\\"msg\\":\\"Hello OxideKit\\",\\"url\\":\\"https:\\\\/\\\\/oxidekit.dev\\",\\"ok\\":true}"}')}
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
					onclick={() => {
						input = '';
						inCursor = { line: 1, column: 1 };
						outCursor = { line: 1, column: 1 };
					}}
					class="wb-icon-btn"
				>
					<Trash2 class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
		</div>
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard
			title={mode === 'stringify' ? 'Raw Input' : 'Stringified / Escaped Input'}
			label="INPUT"
			showIcon
		>
			<JsonCodeEditor
				bind:value={input}
				bind:cursor={inCursor}
				ariaLabel="Input"
				placeholder={mode === 'stringify'
					? 'Paste raw JSON or text to stringify / escape...'
					: 'Paste escaped string or JSON with stringified fields...'}
			/>
			{#snippet footer()}
				<span class="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
					Ln: {inCursor.line} &nbsp;Col: {inCursor.column}
				</span>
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
			title={mode === 'stringify'
				? 'Stringified / Escaped Output'
				: 'Unstringified / Unescaped Output'}
			label="OUTPUT"
		>
			{#snippet actions()}<CopyButton
					text={result.ok ? result.value : ''}
					variant="ghost"
				/>{/snippet}
			<JsonCodeEditor
				readonly
				value={result.ok ? result.value : ''}
				bind:cursor={outCursor}
				ariaLabel="Output"
				placeholder="Output..."
			/>
			{#snippet footer()}
				<span class="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
					Ln: {outCursor.line} &nbsp;Col: {outCursor.column}
				</span>
				<span class="text-[var(--text-muted)]">
					{mode === 'stringify' ? 'Escaped' : 'Unescaped'}
				</span>
			{/snippet}
		</WorkbenchCard>
	</div>
</ToolPageShell>
