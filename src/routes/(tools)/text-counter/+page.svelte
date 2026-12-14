<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { analyzeText } from '#lib/tools/text-counter/engine';
	import { Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('text-counter')!;

	let input = $state('');
	const m = $derived(analyzeText(input));
</script>

<ToolPageShell {tool}>
	<div class="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
		{#each [['Characters', m.characters], ['UTF-8 Bytes', m.utf8Bytes], ['No Spaces', m.charactersNoSpaces], ['Words', m.words], ['Lines', m.lines], ['Paragraphs', m.paragraphs]] as [lbl, val] (lbl)}
			<div class="wb-panel rounded-xl p-3">
				<div class="text-[11px] text-[var(--text-muted)]">{lbl}</div>
				<div class="mt-1 font-mono text-lg font-semibold">{val}</div>
			</div>
		{/each}
	</div>

	<WorkbenchCard title="Text Input" label="UTF-8" showIcon class="flex-1">
		{#snippet actions()}
			<span class="font-mono text-[11px] text-[var(--text-muted)]">
				~{m.readingTimeSeconds}s read
			</span>
			<UiTooltip text="Clear">
				<button
					type="button"
					disabled={!input}
					aria-label="Clear"
					onclick={() => (input = '')}
					class="wb-icon-btn h-7 w-7"
				>
					<Trash2 class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
		{/snippet}
		<textarea
			bind:value={input}
			spellcheck="false"
			aria-label="Text input"
			placeholder="Type or paste text to inspect character & UTF-8 byte counts..."
			class="code-editor min-h-[340px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
		></textarea>
	</WorkbenchCard>
</ToolPageShell>
