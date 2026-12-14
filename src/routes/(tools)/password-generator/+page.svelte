<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiSlider from '#lib/components/ui/UiSlider.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { generatePasswords } from '#lib/tools/password-generator/engine';
	import { RefreshCw } from '@lucide/svelte';

	const tool = getToolBySlug('password-generator')!;

	let length = $state(24);
	let count = $state(5);
	let uppercase = $state(true);
	let lowercase = $state(true);
	let digits = $state(true);
	let symbols = $state(true);
	let excludeAmbiguous = $state(false);
	let nonce = $state(0);

	const result = $derived.by(() => {
		void nonce;
		return generatePasswords({
			length,
			count,
			uppercase,
			lowercase,
			digits,
			symbols,
			excludeAmbiguous
		});
	});
</script>

<ToolPageShell {tool}>
	<div class="wb-panel mb-4 rounded-xl p-4">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div class="flex flex-wrap items-center gap-5 text-xs text-[var(--text-secondary)]">
				<div class="flex items-center gap-3">
					<span>Length</span>
					<UiSlider bind:value={length} min={8} max={64} ariaLabel="Password length" />
					<span class="w-6 font-mono font-semibold text-[var(--text-primary)]">{length}</span>
				</div>
				<label class="flex items-center gap-1.5">
					<span>Count</span>
					<input
						type="number"
						min="1"
						max="25"
						bind:value={count}
						class="wb-input h-8 w-14 rounded-lg px-2 font-mono text-xs"
					/>
				</label>
			</div>

			<div class="flex items-center gap-1.5">
				{#if result.ok}
					<span class="mr-2 font-mono text-xs text-[var(--text-muted)]">
						~{result.value.entropyBits} bits
					</span>
				{/if}
				<button type="button" onclick={() => nonce++} class="wb-btn">
					<RefreshCw class="h-3.5 w-3.5" /><span>Regenerate</span>
				</button>
				<CopyButton
					text={result.ok ? result.value.passwords.join('\n') : ''}
					label="Copy All"
					variant="primary"
				/>
			</div>
		</div>

		<div class="mt-3 flex flex-wrap gap-3 border-t border-[var(--border-hairline)] pt-3">
			<UiSwitch bind:checked={uppercase} label="A–Z" />
			<UiSwitch bind:checked={lowercase} label="a–z" />
			<UiSwitch bind:checked={digits} label="0–9" />
			<UiSwitch bind:checked={symbols} label="Symbols" />
			<UiSwitch bind:checked={excludeAmbiguous} label="Exclude 0O1lI" />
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
			{#each result.value.passwords as pw, i (i)}
				<div
					class="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[var(--bg-subtle)]"
				>
					<code class="code-editor text-sm break-all select-all">{pw}</code>
					<CopyButton text={pw} variant="ghost" />
				</div>
			{/each}
		</div>
	{/if}
</ToolPageShell>
