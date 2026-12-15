<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { processSvg } from '#lib/tools/svg-preview/engine';
	import { formatBytes } from '#lib/tools/types';
	import { AlertCircle, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('svg-preview')!;

	const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`;

	let input = $state(loadDraft('svg-preview', SAMPLE_SVG));
	let previewBg = $state('dark');

	$effect(() => saveDraft('svg-preview', input));

	const result = $derived(processSvg(input));
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<UiTabs
			bind:value={previewBg}
			items={[
				{ value: 'dark', label: 'Dark Canvas' },
				{ value: 'light', label: 'Light Canvas' }
			]}
		/>
		<div class="flex items-center gap-1.5">
			<CopyButton text={result.ok ? result.value.minified : ''} label="Copy Minified" />
			<CopyButton
				text={result.ok ? result.value.cssBackground : ''}
				label="Copy CSS URI"
				variant="primary"
			/>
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
		<WorkbenchCard title="SVG Markup" label="SVG" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="SVG markup"
				placeholder="Paste <svg>...</svg>..."
				class="code-editor min-h-[340px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="inline-flex items-center gap-1 text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{result.error}
					</span>
				{:else}
					<span class="font-mono text-[11px] text-emerald-500">
						{formatBytes(result.value.originalBytes)} → {formatBytes(result.value.minifiedBytes)}
					</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<div class="flex flex-col gap-4">
			<WorkbenchCard title="Sanitized Preview" label="PREVIEW">
				<div
					class="flex min-h-[200px] flex-1 items-center justify-center p-6 {previewBg === 'light'
						? 'bg-white'
						: 'bg-[#0a0a0a]'}"
				>
					{#if result.ok}
						<img
							src={result.value.dataUri}
							alt="Sanitized SVG preview"
							class="max-h-48 max-w-full object-contain"
						/>
					{:else}
						<span class="text-xs text-[var(--text-muted)]">No valid SVG</span>
					{/if}
				</div>
			</WorkbenchCard>

			<WorkbenchCard title="CSS Data URI" label="CSS">
				{#snippet actions()}<CopyButton
						text={result.ok ? result.value.cssBackground : ''}
						variant="ghost"
					/>{/snippet}
				<div
					class="code-editor max-h-28 overflow-auto p-3 text-xs break-all text-[var(--text-secondary)]"
				>
					{result.ok ? result.value.cssBackground : '—'}
				</div>
			</WorkbenchCard>
		</div>
	</div>
</ToolPageShell>
