<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { parseColor } from '#lib/tools/color-converter/engine';
	import { AlertCircle } from '@lucide/svelte';

	const tool = getToolBySlug('color-converter')!;

	let input = $state('#3b82f6');
	const result = $derived(parseColor(input));
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex items-center gap-2.5">
		<input
			type="color"
			aria-label="Color picker"
			value={result.ok ? result.value.hex : '#3b82f6'}
			oninput={(e) => (input = e.currentTarget.value)}
			class="h-10 w-12 cursor-pointer rounded-md border border-[var(--border-hairline)] bg-transparent p-0.5"
		/>
		<input
			bind:value={input}
			type="text"
			aria-label="Color value"
			placeholder="#3b82f6, rgb(59, 130, 246), or hsl(217, 91%, 60%)"
			class="wb-input code-editor flex-1 rounded-lg px-3.5 py-2 text-sm"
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
		<div class="grid gap-4 lg:grid-cols-3">
			<div
				class="flex h-40 flex-col justify-between rounded-lg border border-[var(--border-hairline)] p-4 font-mono text-xs"
				style="background-color: {result.value.hex}; color: {result.value.contrastWhite >=
				result.value.contrastBlack
					? '#ffffff'
					: '#111318'}"
			>
				<span class="font-semibold">{result.value.hex}</span>
				<div class="flex gap-3 text-[11px] opacity-90">
					<span>vs White: {result.value.contrastWhite}:1</span>
					<span>vs Black: {result.value.contrastBlack}:1</span>
				</div>
			</div>

			<div
				class="wb-panel divide-y divide-[var(--border-hairline)] overflow-hidden rounded-lg lg:col-span-2"
			>
				{#each [['HEX', result.value.hex], ['RGB', result.value.rgb], ['HSL', result.value.hsl]] as [fmt, val] (fmt)}
					<div class="flex items-center justify-between px-4 py-3">
						<div>
							<div class="text-[11px] text-[var(--text-muted)]">{fmt}</div>
							<code class="code-editor text-sm font-medium">{val}</code>
						</div>
						<CopyButton text={val} variant="ghost" />
					</div>
				{/each}
			</div>
		</div>
	{/if}
</ToolPageShell>
