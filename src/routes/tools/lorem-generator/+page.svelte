<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { generateLorem, type LoremMode } from '#lib/tools/lorem-generator/engine';
	import { RefreshCw } from '@lucide/svelte';

	const tool = getToolBySlug('lorem-generator')!;

	let mode = $state('paragraphs');
	let count = $state(3);
	let seed = $state(1);

	const output = $derived(generateLorem(mode as LoremMode, count, seed));
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2.5">
			<UiTabs
				bind:value={mode}
				items={[
					{ value: 'paragraphs', label: 'Paragraphs' },
					{ value: 'sentences', label: 'Sentences' },
					{ value: 'words', label: 'Words' },
					{ value: 'mock-json', label: 'Mock JSON' }
				]}
			/>
			<label class="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
				<span>Count</span>
				<input
					type="number"
					min="1"
					max="50"
					bind:value={count}
					class="wb-input h-8 w-16 rounded-lg px-2 font-mono text-xs"
				/>
			</label>
		</div>
		<div class="flex items-center gap-1.5">
			<button type="button" onclick={() => seed++} class="wb-btn">
				<RefreshCw class="h-3.5 w-3.5" /><span>Regenerate</span>
			</button>
			<CopyButton text={output} variant="primary" />
		</div>
	</div>

	<WorkbenchCard
		title="Generated Output"
		label={mode === 'mock-json' ? 'JSON' : 'TEXT'}
		class="flex-1"
	>
		{#snippet actions()}<CopyButton text={output} variant="ghost" />{/snippet}
		<textarea
			readonly
			value={output}
			spellcheck="false"
			aria-label="Generated output"
			class="code-editor min-h-[380px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none"
		></textarea>
	</WorkbenchCard>
</ToolPageShell>
