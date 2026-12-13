<script lang="ts">
	import { browser } from '$app/env';
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { parseUserAgent } from '#lib/tools/user-agent/engine';
	import { MonitorSmartphone, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('user-agent')!;

	let input = $state(
		browser
			? navigator.userAgent
			: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
	);

	const parsed = $derived(parseUserAgent(input));
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex items-center justify-end gap-1.5">
		<button
			type="button"
			onclick={() => {
				if (browser) input = navigator.userAgent;
			}}
			class="wb-btn"
		>
			<MonitorSmartphone class="h-3.5 w-3.5" /><span>Use my browser UA</span>
		</button>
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

	<div class="mb-5">
		<WorkbenchCard title="User-Agent String" label="RAW UA" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="User-Agent string"
				placeholder="Paste User-Agent..."
				class="code-editor h-24 w-full resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>

	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		{#each [['Browser', parsed.browser], ['Engine', parsed.engine], ['Operating System', parsed.os], ['Device Type', parsed.device]] as [lbl, val] (lbl)}
			<WorkbenchCard label={lbl.toUpperCase()}>
				<div class="p-4 font-mono text-sm font-semibold text-[var(--text-primary)]">{val}</div>
			</WorkbenchCard>
		{/each}
	</div>
</ToolPageShell>
