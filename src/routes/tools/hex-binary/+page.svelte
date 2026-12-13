<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { convertBytes, type ByteInputMode } from '#lib/tools/hex-binary/engine';
	import { Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('hex-binary')!;

	let mode = $state<ByteInputMode>('text');
	let input = $state(loadDraft('hex-binary', 'OxideKit 1.0'));
	$effect(() => saveDraft('hex-binary', input));

	const result = $derived(convertBytes(input, mode));
	const data = $derived(result.ok ? result.value : null);
</script>

<ToolPageShell {tool}>
	<div class="mb-5 flex flex-wrap items-center justify-between gap-2">
		<UiTabs
			bind:value={mode}
			items={[
				{ value: 'text', label: 'UTF-8 Text' },
				{ value: 'hex', label: 'Hex' },
				{ value: 'binary', label: 'Binary (8-bit)' }
			]}
		/>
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

	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Input ({mode.toUpperCase()})" label={mode.toUpperCase()} showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Byte input"
				placeholder={mode === 'text'
					? 'Type UTF-8 text...'
					: mode === 'hex'
						? '4F 78 69 64 65 4B 69 74'
						: '01001111 01111000'}
				class="code-editor min-h-[260px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="text-rose-500">{result.error}</span>
				{:else if data}
					<span class="text-[var(--text-muted)]">{data.byteLength} bytes</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="Hex Dump (16 bytes/row)" label="HEXDUMP">
			{#snippet actions()}
				{#if data}
					<CopyButton text={data.hexDump} variant="ghost" />
				{/if}
			{/snippet}
			<pre
				class="code-editor min-h-[260px] flex-1 overflow-x-auto p-4 text-xs text-[var(--text-primary)]">{data?.hexDump ??
					''}</pre>
		</WorkbenchCard>
	</div>

	{#if data && data.byteLength > 0}
		<div class="mt-5 grid gap-4 md:grid-cols-2">
			{#each [['UTF-8 Text', data.text], ['Hex (spaced)', data.hexSpaced], ['Binary (8-bit)', data.binary], ['Decimal Bytes', data.decimal]] as [label, val] (label)}
				<WorkbenchCard title={label}>
					{#snippet actions()}
						<CopyButton text={val} variant="ghost" />
					{/snippet}
					<div class="code-editor p-3.5 text-xs break-all text-[var(--text-primary)]">{val}</div>
				</WorkbenchCard>
			{/each}
		</div>
	{/if}
</ToolPageShell>
