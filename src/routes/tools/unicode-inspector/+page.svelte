<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { inspectUnicode } from '#lib/tools/unicode-inspector/engine';
	import { Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('unicode-inspector')!;

	let input = $state(loadDraft('unicode-inspector', 'DevSpace 🚀 Việt'));
	$effect(() => saveDraft('unicode-inspector', input));

	const items = $derived(inspectUnicode(input));
</script>

<ToolPageShell {tool}>
	<div class="mb-5">
		<WorkbenchCard title="Text / Characters" label="UTF-8" showIcon>
			{#snippet actions()}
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
				aria-label="Unicode input"
				placeholder="Type characters or emojis..."
				class="code-editor h-20 w-full resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>

	<WorkbenchCard title="Code Point Breakdown" label="{items.length} CHARS">
		<div class="max-h-[400px] overflow-auto">
			<table class="w-full text-left text-xs">
				<thead class="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
					<tr>
						<th class="px-3.5 py-2 font-medium">Char</th>
						<th class="px-3.5 py-2 font-medium">Code Point</th>
						<th class="px-3.5 py-2 font-medium">UTF-8 Hex</th>
						<th class="px-3.5 py-2 font-medium">JS Escape</th>
						<th class="px-3.5 py-2 font-medium">HTML Hex</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-[var(--border-hairline)] font-mono">
					{#each items as item, idx (idx)}
						<tr>
							<td class="px-3.5 py-2 text-base">{item.char === ' ' ? '␣' : item.char}</td>
							<td class="px-3.5 py-2 text-emerald-500">{item.codePoint}</td>
							<td class="px-3.5 py-2 text-sky-400">{item.utf8Hex}</td>
							<td class="px-3.5 py-2 text-[var(--text-secondary)]">{item.jsEscape}</td>
							<td class="px-3.5 py-2 text-[var(--text-muted)]">{item.htmlHex}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</WorkbenchCard>
</ToolPageShell>
