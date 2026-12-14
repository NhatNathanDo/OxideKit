<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { decodeHtmlEntities, encodeHtmlEntities } from '#lib/tools/html-entities/engine';
	import { ArrowLeftRight, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('html-entities')!;

	let input = $state(loadDraft('html-entities'));
	$effect(() => saveDraft('html-entities', input));
	let mode = $state('encode');
	let encodeNonAscii = $state(false);

	const result = $derived(
		mode === 'encode' ? encodeHtmlEntities(input, encodeNonAscii) : decodeHtmlEntities(input)
	);

	function swap() {
		if (!result.ok || !result.value) return;
		input = result.value;
		mode = mode === 'encode' ? 'decode' : 'encode';
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex items-center gap-2.5">
			<UiTabs
				bind:value={mode}
				items={[
					{ value: 'encode', label: 'Encode' },
					{ value: 'decode', label: 'Decode' }
				]}
			/>
			{#if mode === 'encode'}
				<UiSwitch bind:checked={encodeNonAscii} label="Encode non-ASCII" />
			{/if}
		</div>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={() =>
					(input =
						mode === 'encode'
							? '<div class="card">Hello & "welcome" © 2026</div>'
							: '&lt;div class=&quot;card&quot;&gt;Hello &amp; &quot;welcome&quot; &copy; 2026&lt;/div&gt;')}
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
			title={mode === 'encode' ? 'HTML / Text' : 'Encoded Entities'}
			label="INPUT"
			showIcon
		>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Input"
				placeholder="Paste input..."
				class="code-editor min-h-[360px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>

		<WorkbenchCard title="Output" label="OUTPUT">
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
