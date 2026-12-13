<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { checkContrast } from '#lib/tools/contrast-checker/engine';
	import { ArrowLeftRight, Check, X } from '@lucide/svelte';

	const tool = getToolBySlug('contrast-checker')!;

	let fg = $state(loadDraft('contrast-fg', '#FAFAFA'));
	let bg = $state(loadDraft('contrast-bg', '#080808'));
	$effect(() => saveDraft('contrast-fg', fg));
	$effect(() => saveDraft('contrast-bg', bg));

	const result = $derived(checkContrast(fg, bg));
	const data = $derived(result.ok ? result.value : null);

	function swap() {
		const tmp = fg;
		fg = bg;
		bg = tmp;
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-5 flex flex-wrap items-center gap-3">
		<div class="flex items-center gap-2">
			<input
				type="color"
				aria-label="Foreground color picker"
				value={data?.fgHex ?? '#fafafa'}
				oninput={(e) => (fg = e.currentTarget.value.toUpperCase())}
				class="h-9 w-9 cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-transparent p-0.5"
			/>
			<input
				bind:value={fg}
				type="text"
				aria-label="Foreground HEX"
				class="wb-input code-editor h-9 w-28 rounded-lg px-2.5 text-xs"
			/>
		</div>

		<button type="button" onclick={swap} aria-label="Swap colors" class="wb-icon-btn">
			<ArrowLeftRight class="h-3.5 w-3.5" />
		</button>

		<div class="flex items-center gap-2">
			<input
				type="color"
				aria-label="Background color picker"
				value={data?.bgHex ?? '#080808'}
				oninput={(e) => (bg = e.currentTarget.value.toUpperCase())}
				class="h-9 w-9 cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-transparent p-0.5"
			/>
			<input
				bind:value={bg}
				type="text"
				aria-label="Background HEX"
				class="wb-input code-editor h-9 w-28 rounded-lg px-2.5 text-xs"
			/>
		</div>
	</div>

	{#if !data}
		<div
			class="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-500"
		>
			{result.ok ? '' : result.error}
		</div>
	{:else}
		<div class="grid gap-5 lg:grid-cols-2">
			<WorkbenchCard title="Live Preview" label="{data.fgHex} on {data.bgHex}">
				<div
					class="flex min-h-[240px] flex-col justify-center gap-3 p-6"
					style="background-color: {data.bgHex}; color: {data.fgHex};"
				>
					<p class="text-2xl font-bold tracking-tight">Large Heading Text (24px Bold)</p>
					<p class="text-sm leading-relaxed">
						The quick brown fox jumps over the lazy dog. Good contrast keeps documentation,
						dashboards, and code editors comfortable for long sessions.
					</p>
					<p class="font-mono text-xs opacity-90">const ratio = "{data.ratioText}";</p>
				</div>
			</WorkbenchCard>

			<WorkbenchCard title="WCAG 2.1 Compliance" label={data.grade}>
				<div class="space-y-4 p-5">
					<div class="flex items-baseline justify-between">
						<span class="text-xs text-[var(--text-muted)]">Contrast Ratio</span>
						<span class="font-mono text-3xl font-bold text-[var(--text-primary)]">
							{data.ratioText}
						</span>
					</div>

					<div class="grid grid-cols-2 gap-2.5 text-xs">
						{#each [['AA Normal (≥ 4.5)', data.aaNormal], ['AA Large (≥ 3.0)', data.aaLarge], ['AAA Normal (≥ 7.0)', data.aaaNormal], ['AAA Large (≥ 4.5)', data.aaaLarge]] as [label, pass] (label)}
							<div class="wb-well flex items-center justify-between rounded-lg px-3 py-2.5">
								<span class="text-[var(--text-secondary)]">{label}</span>
								<span
									class="inline-flex items-center gap-1 font-mono font-semibold {pass
										? 'text-emerald-500'
										: 'text-rose-500'}"
								>
									{#if pass}
										<Check class="h-3.5 w-3.5" /> PASS
									{:else}
										<X class="h-3.5 w-3.5" /> FAIL
									{/if}
								</span>
							</div>
						{/each}
					</div>
				</div>
			</WorkbenchCard>
		</div>
	{/if}
</ToolPageShell>
