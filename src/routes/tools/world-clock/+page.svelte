<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { formatWorldClock } from '#lib/tools/world-clock/engine';
	import { Pause, Play, RotateCcw } from '@lucide/svelte';

	const tool = getToolBySlug('world-clock')!;

	let live = $state(true);
	let epochMs = $state(Date.now());
	let customInput = $state('');

	$effect(() => {
		if (!live) return;
		const id = setInterval(() => {
			epochMs = Date.now();
		}, 1000);
		return () => clearInterval(id);
	});

	function applyCustom() {
		const raw = customInput.trim();
		if (!raw) return;
		live = false;
		if (/^-?\d+$/.test(raw)) {
			const n = Number(raw);
			epochMs = Math.abs(n) < 1e11 ? n * 1000 : n;
		} else {
			const parsed = Date.parse(raw);
			if (!Number.isNaN(parsed)) epochMs = parsed;
		}
	}

	const rows = $derived(formatWorldClock(epochMs));
	const isoString = $derived(new Date(epochMs).toISOString());
	const unixSec = $derived(Math.floor(epochMs / 1000).toString());
</script>

<ToolPageShell {tool}>
	<div class="mb-5 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<button type="button" onclick={() => (live = !live)} class="wb-btn wb-btn-primary">
				{#if live}
					<Pause class="h-3.5 w-3.5" /><span>Pause</span>
				{:else}
					<Play class="h-3.5 w-3.5" /><span>Live</span>
				{/if}
			</button>
			<button
				type="button"
				onclick={() => {
					epochMs = Date.now();
					customInput = '';
					live = true;
				}}
				class="wb-btn"
			>
				<RotateCcw class="h-3.5 w-3.5" /><span>Now</span>
			</button>
			<input
				bind:value={customInput}
				onkeydown={(e) => e.key === 'Enter' && applyCustom()}
				type="text"
				aria-label="Custom Unix timestamp or ISO date"
				placeholder="Paste Unix epoch or ISO-8601 & Enter..."
				class="wb-input h-8 w-64 rounded-lg px-3 font-mono text-xs"
			/>
			<button type="button" onclick={applyCustom} class="wb-btn">Apply</button>
		</div>

		<div class="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
			<span>Unix: <strong class="text-[var(--text-primary)]">{unixSec}</strong></span>
			<CopyButton text={unixSec} variant="ghost" />
			<span>ISO: <strong class="text-[var(--text-primary)]">{isoString}</strong></span>
			<CopyButton text={isoString} variant="ghost" />
		</div>
	</div>

	<WorkbenchCard title="Global Developer Timezones" label={live ? 'LIVE · 1S' : 'FROZEN'}>
		<div class="divide-y divide-[var(--border-hairline)]">
			{#each rows as row (row.id)}
				<div class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
					<div class="min-w-[180px]">
						<div class="font-medium text-[var(--text-primary)]">{row.label}</div>
						<div class="font-mono text-[11px] text-[var(--text-muted)]">
							{row.id} · {row.offset}
						</div>
					</div>
					<div class="flex items-center gap-3">
						<span class="font-mono text-[var(--text-muted)]">{row.dateOnly}</span>
						<span class="font-mono text-sm font-semibold text-[var(--text-primary)]">
							{row.timeOnly}
						</span>
						<CopyButton text={`${row.formatted} (${row.offset})`} variant="ghost" />
					</div>
				</div>
			{/each}
		</div>
	</WorkbenchCard>
</ToolPageShell>
