<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { convertNumberBase, type NumberBase } from '#lib/tools/number-base/engine';
	import { AlertCircle } from '@lucide/svelte';

	const tool = getToolBySlug('number-base')!;

	let input = $state('255');
	let fromBase = $state('10');

	const result = $derived(convertNumberBase(input, Number(fromBase) as NumberBase));
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center gap-2">
		<UiTabs
			bind:value={fromBase}
			items={[
				{ value: '2', label: 'Binary (2)' },
				{ value: '8', label: 'Octal (8)' },
				{ value: '10', label: 'Decimal (10)' },
				{ value: '16', label: 'Hex (16)' }
			]}
		/>
		<input
			bind:value={input}
			type="text"
			aria-label="Integer input"
			placeholder="Enter integer..."
			class="wb-input code-editor h-8 flex-1 rounded-lg px-3 text-sm"
		/>
	</div>

	{#if !result.ok}
		<div
			role="alert"
			class="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-500"
		>
			<AlertCircle class="h-4 w-4 shrink-0" /><span>{result.error}</span>
		</div>
	{:else}
		<div class="wb-panel divide-y divide-[var(--border-hairline)] overflow-hidden rounded-xl">
			{#each [['Binary (Base 2)', result.value.binary], ['Octal (Base 8)', result.value.octal], ['Decimal (Base 10)', result.value.decimal], ['Hexadecimal (Base 16)', result.value.hex]] as [lbl, val] (lbl)}
				<div class="flex items-center justify-between gap-3 px-4 py-3">
					<div class="min-w-0">
						<div class="text-[11px] text-[var(--text-muted)]">{lbl}</div>
						<code class="code-editor text-sm font-medium break-all">{val}</code>
					</div>
					<CopyButton text={val} variant="ghost" />
				</div>
			{/each}
		</div>
	{/if}
</ToolPageShell>
