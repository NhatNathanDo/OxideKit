<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { calculateCssClamp, pxToRem, remToPx } from '#lib/tools/css-clamp/engine';

	const tool = getToolBySlug('css-clamp')!;

	let minSizePx = $state(16);
	let maxSizePx = $state(36);
	let minViewportPx = $state(375);
	let maxViewportPx = $state(1280);
	let rootFontSizePx = $state(16);

	let quickPx = $state(24);
	let quickRem = $state(1.5);

	const result = $derived(
		calculateCssClamp({ minSizePx, maxSizePx, minViewportPx, maxViewportPx, rootFontSizePx })
	);
	const data = $derived(result.ok ? result.value : null);
</script>

<ToolPageShell {tool}>
	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Fluid clamp() Parameters" label="PIXELS">
			<div class="grid grid-cols-2 gap-3 p-4 text-xs">
				<label class="space-y-1">
					<span class="text-[var(--text-muted)]">Min size (px)</span>
					<input
						bind:value={minSizePx}
						type="number"
						class="wb-input h-9 w-full rounded-lg px-3 font-mono"
					/>
				</label>
				<label class="space-y-1">
					<span class="text-[var(--text-muted)]">Max size (px)</span>
					<input
						bind:value={maxSizePx}
						type="number"
						class="wb-input h-9 w-full rounded-lg px-3 font-mono"
					/>
				</label>
				<label class="space-y-1">
					<span class="text-[var(--text-muted)]">Min viewport (px)</span>
					<input
						bind:value={minViewportPx}
						type="number"
						class="wb-input h-9 w-full rounded-lg px-3 font-mono"
					/>
				</label>
				<label class="space-y-1">
					<span class="text-[var(--text-muted)]">Max viewport (px)</span>
					<input
						bind:value={maxViewportPx}
						type="number"
						class="wb-input h-9 w-full rounded-lg px-3 font-mono"
					/>
				</label>
				<label class="col-span-2 space-y-1">
					<span class="text-[var(--text-muted)]">Root font-size (px)</span>
					<input
						bind:value={rootFontSizePx}
						type="number"
						class="wb-input h-9 w-full rounded-lg px-3 font-mono"
					/>
				</label>
			</div>
		</WorkbenchCard>

		<div class="space-y-5">
			<WorkbenchCard title="Generated CSS" label="CLAMP()">
				{#snippet actions()}
					{#if data}
						<CopyButton text={data.css} variant="ghost" />
					{/if}
				{/snippet}
				<div class="p-4">
					{#if data}
						<div class="wb-well rounded-lg p-3.5 font-mono text-sm text-[var(--text-primary)]">
							font-size: {data.css};
						</div>
						<div class="mt-3 grid grid-cols-2 gap-2 text-xs text-[var(--text-muted)]">
							<div>
								Min: <span class="font-mono text-[var(--text-primary)]">{data.minRem}</span>
							</div>
							<div>
								Max: <span class="font-mono text-[var(--text-primary)]">{data.maxRem}</span>
							</div>
							<div>
								Slope: <span class="font-mono text-[var(--text-primary)]">{data.slopeVw}</span>
							</div>
							<div>
								Intercept:
								<span class="font-mono text-[var(--text-primary)]">{data.interceptRem}</span>
							</div>
						</div>
					{:else}
						<p class="text-xs text-rose-500">{result.ok ? '' : result.error}</p>
					{/if}
				</div>
			</WorkbenchCard>

			<WorkbenchCard title="Quick PX ↔ REM" label="ROOT {rootFontSizePx}PX">
				<div class="grid grid-cols-2 gap-3 p-4 text-xs">
					<div class="space-y-1">
						<label class="text-[var(--text-muted)]" for="q-px">Pixels (px)</label>
						<input
							id="q-px"
							bind:value={quickPx}
							type="number"
							class="wb-input h-9 w-full rounded-lg px-3 font-mono"
						/>
						<div class="pt-1 font-mono text-[var(--text-primary)]">
							= {pxToRem(quickPx, rootFontSizePx)}
						</div>
					</div>
					<div class="space-y-1">
						<label class="text-[var(--text-muted)]" for="q-rem">REM</label>
						<input
							id="q-rem"
							bind:value={quickRem}
							type="number"
							step="0.125"
							class="wb-input h-9 w-full rounded-lg px-3 font-mono"
						/>
						<div class="pt-1 font-mono text-[var(--text-primary)]">
							= {remToPx(quickRem, rootFontSizePx)}
						</div>
					</div>
				</div>
			</WorkbenchCard>
		</div>
	</div>
</ToolPageShell>
