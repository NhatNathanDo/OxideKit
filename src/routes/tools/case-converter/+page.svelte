<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { convertAllCases } from '#lib/tools/case-converter/engine';
	import { Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('case-converter')!;

	let input = $state('parseHTMLResponse_v2\nuser_profile_settings');
	const conversions = $derived(Object.entries(convertAllCases(input)));
</script>

<ToolPageShell {tool}>
	<div class="mb-5">
		<WorkbenchCard title="Input Identifiers" label="TEXT" showIcon>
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
				aria-label="Input text"
				placeholder="Type identifiers or text..."
				class="code-editor h-24 w-full resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>

	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each conversions as [label, value] (label)}
			<WorkbenchCard {label}>
				{#snippet actions()}<CopyButton text={value} variant="ghost" />{/snippet}
				<pre class="code-editor max-h-24 overflow-auto p-3 text-xs whitespace-pre-wrap">{value ||
						'—'}</pre>
			</WorkbenchCard>
		{/each}
	</div>
</ToolPageShell>
