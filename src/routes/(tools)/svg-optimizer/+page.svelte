<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { optimizeSvg } from '#lib/tools/svg-optimizer/engine';
	import { formatBytes } from '#lib/tools/types';
	import { downloadTextFile } from '#lib/utils/file';
	import { AlertCircle, Download, FileCode2 } from '@lucide/svelte';

	const tool = getToolBySlug('svg-optimizer')!;

	const SAMPLE_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Sample SVG -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24.0000 24.0000" fill="none" stroke="currentColor" stroke-width="2">
  <metadata>OxideKit</metadata>
  <circle cx="12.0000" cy="12.0000" r="9.5000" />
  <path d="M 9.12345 12.5678 L 11.2345 14.6789 L 15.8765 10.1234" />
</svg>`;

	let input = $state(SAMPLE_SVG);
	let removeComments = $state(true);
	let removeMetadata = $state(true);
	let removeXmlDecl = $state(true);
	let collapseWhitespace = $state(true);
	let roundDecimals = $state(true);

	const result = $derived(
		optimizeSvg(input, {
			removeComments,
			removeMetadata,
			removeXmlDecl,
			collapseWhitespace,
			roundDecimals,
			precision: 2
		})
	);
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-3">
			<UiSwitch bind:checked={removeXmlDecl} label="Strip XML decl" />
			<UiSwitch bind:checked={removeComments} label="Comments" />
			<UiSwitch bind:checked={removeMetadata} label="Metadata" />
			<UiSwitch bind:checked={roundDecimals} label="Round decimals" />
			<UiSwitch bind:checked={collapseWhitespace} label="Minify whitespace" />
		</div>
		<div class="flex items-center gap-1.5">
			<button type="button" onclick={() => (input = SAMPLE_SVG)} class="wb-btn">
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<button
				type="button"
				disabled={!result.ok}
				onclick={() =>
					result.ok && downloadTextFile(result.value, 'optimized.svg', 'image/svg+xml')}
				class="wb-icon-btn"
				aria-label="Download SVG"
			>
				<Download class="h-3.5 w-3.5" />
			</button>
			<CopyButton text={result.ok ? result.value : ''} variant="primary" />
		</div>
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Raw SVG" label="INPUT" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Raw SVG"
				class="code-editor min-h-[380px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="inline-flex items-center gap-1 text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{result.error}
					</span>
				{:else if result.meta}
					<span class="font-mono text-[11px] text-[var(--text-muted)]">
						Input: {formatBytes(result.meta.inputBytes)}
					</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="Optimized SVG" label="OUTPUT">
			{#snippet actions()}
				<CopyButton text={result.ok ? result.value : ''} variant="ghost" />
			{/snippet}
			<textarea
				readonly
				value={result.ok ? result.value : ''}
				spellcheck="false"
				aria-label="Optimized SVG"
				class="code-editor min-h-[380px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none"
			></textarea>
			{#snippet footer()}
				{#if result.ok && result.meta}
					<span class="font-mono text-[11px] text-emerald-500">
						Saved {formatBytes(result.meta.savedBytes)} ({result.meta.savedPercent}%)
					</span>
					<span class="font-mono text-[11px] text-[var(--text-muted)]">
						Output: {formatBytes(result.meta.outputBytes)}
					</span>
				{/if}
			{/snippet}
		</WorkbenchCard>
	</div>
</ToolPageShell>
