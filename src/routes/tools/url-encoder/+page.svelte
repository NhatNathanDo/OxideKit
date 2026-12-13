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
	import { decodeUrl, encodeUrl, type UrlEncodeMode } from '#lib/tools/url-encoder/engine';
	import { AlertCircle, ArrowLeftRight, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('url-encoder')!;

	let input = $state(loadDraft('url-encoder'));
	$effect(() => saveDraft('url-encoder', input));
	let action = $state('encode');
	let mode = $state('component');
	let plusForSpace = $state(false);

	const result = $derived(
		action === 'encode'
			? encodeUrl(input, { mode: mode as UrlEncodeMode, plusForSpace })
			: decodeUrl(input, { mode: mode as UrlEncodeMode, plusForSpace })
	);

	function swap() {
		if (!result.ok || !result.value) return;
		input = result.value;
		action = action === 'encode' ? 'decode' : 'encode';
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<UiTabs
				bind:value={action}
				items={[
					{ value: 'encode', label: 'Encode' },
					{ value: 'decode', label: 'Decode' }
				]}
			/>
			<UiSelect
				bind:value={mode}
				ariaLabel="Encoding mode"
				options={[
					{ value: 'component', label: 'Component' },
					{ value: 'full-uri', label: 'Full URI' }
				]}
			/>
			<UiSwitch bind:checked={plusForSpace} label="+ as space" />
		</div>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={() =>
					(input =
						action === 'encode'
							? 'https://api.devspace.dev/search?q=hello world&tag=a/b'
							: 'https%3A%2F%2Fapi.devspace.dev%2Fsearch%3Fq%3Dhello%20world')}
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
		<WorkbenchCard title="Input" label="SOURCE" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Input"
				placeholder="Paste URL or string..."
				class="code-editor min-h-[360px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="inline-flex items-center gap-1 text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{result.error}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">
						{mode === 'component' ? 'encodeURIComponent' : 'encodeURI'}
					</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="Output" label="RESULT">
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
