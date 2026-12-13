<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { decodeBase64, encodeBase64 } from '#lib/tools/base64/engine';
	import { AlertCircle, ArrowLeftRight, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('base64')!;

	let input = $state(loadDraft('base64'));
	$effect(() => saveDraft('base64', input));
	let mode = $state('encode');
	let urlSafe = $state(false);

	const result = $derived(
		mode === 'encode' ? encodeBase64(input, { urlSafe }) : decodeBase64(input)
	);

	function swap() {
		if (!result.ok || !result.value) return;
		input = result.value;
		mode = mode === 'encode' ? 'decode' : 'encode';
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<UiTabs
				bind:value={mode}
				items={[
					{ value: 'encode', label: 'Encode' },
					{ value: 'decode', label: 'Decode' }
				]}
			/>
			{#if mode === 'encode'}
				<UiSwitch bind:checked={urlSafe} label="URL-safe" />
			{/if}
		</div>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={() =>
					(input = mode === 'encode' ? 'Hello DevSpace 🚀' : 'SGVsbG8gRGV2U3BhY2Ug8J+agA==')}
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
			title={mode === 'encode' ? 'Plain UTF-8' : 'Base64 String'}
			label={mode === 'encode' ? 'UTF-8' : 'BASE64'}
			showIcon
		>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Input"
				placeholder="Paste input..."
				class="code-editor min-h-[360px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="inline-flex items-center gap-1 text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{result.error}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Encoding only (not encryption)</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard
			title={mode === 'encode' ? 'Base64 Output' : 'Decoded UTF-8'}
			label={mode === 'encode' ? 'BASE64' : 'UTF-8'}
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
				class="code-editor min-h-[360px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
