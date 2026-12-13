<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { generateUuids, type UuidVersion } from '#lib/tools/uuid-generator/engine';
	import { RefreshCw } from '@lucide/svelte';

	const tool = getToolBySlug('uuid-generator')!;

	let version = $state('v4');
	let count = $state(8);
	let uppercase = $state(false);
	let hyphens = $state(true);
	let nonce = $state(0);

	const result = $derived.by(() => {
		void nonce;
		return generateUuids({ version: version as UuidVersion, count, uppercase, hyphens });
	});

	const allText = $derived(result.ok ? result.value.join('\n') : '');
</script>

<ToolPageShell {tool}>
	<div class="mb-3 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2.5">
			<UiTabs
				bind:value={version}
				items={[
					{ value: 'v4', label: 'UUID v4' },
					{ value: 'v7', label: 'UUID v7' }
				]}
			/>
			<label class="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
				<span>Count</span>
				<input
					type="number"
					min="1"
					max="100"
					bind:value={count}
					class="wb-input h-8 w-16 rounded-lg px-2 font-mono text-xs"
				/>
			</label>
			<UiSwitch bind:checked={uppercase} label="Uppercase" />
			<UiSwitch bind:checked={hyphens} label="Hyphens" />
		</div>
		<div class="flex items-center gap-1.5">
			<button type="button" onclick={() => nonce++} class="wb-btn">
				<RefreshCw class="h-3.5 w-3.5" /><span>Regenerate</span>
			</button>
			<CopyButton text={allText} label="Copy All" variant="primary" />
		</div>
	</div>

	{#if !result.ok}
		<div
			role="alert"
			class="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-500"
		>
			{result.error}
		</div>
	{:else}
		<div class="wb-panel divide-y divide-[var(--border-hairline)] overflow-hidden rounded-xl">
			{#each result.value as id, i (id + '-' + i)}
				<div class="flex items-center justify-between gap-3 px-4 py-2 hover:bg-[var(--bg-subtle)]">
					<code class="code-editor text-xs select-all">{id}</code>
					<CopyButton text={id} variant="ghost" />
				</div>
			{/each}
		</div>
	{/if}
</ToolPageShell>
