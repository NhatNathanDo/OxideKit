<script lang="ts">
	import { onMount } from 'svelte';
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import {
		dateStringToEpoch,
		epochToDate,
		type TimestampUnit
	} from '#lib/tools/timestamp-converter/engine';
	import { AlertCircle, Pause, Play } from '@lucide/svelte';

	const tool = getToolBySlug('timestamp-converter')!;

	let nowMs = $state(Date.now());
	let paused = $state(false);
	let epochInput = $state(String(Math.floor(Date.now() / 1000)));
	let unit = $state('auto');
	let dateInput = $state(new Date().toISOString());

	onMount(() => {
		const id = setInterval(() => {
			if (!paused) nowMs = Date.now();
		}, 1000);
		return () => clearInterval(id);
	});

	const nowSeconds = $derived(Math.floor(nowMs / 1000));
	const fromEpoch = $derived(epochToDate(epochInput, unit as TimestampUnit, nowMs));
	const fromDate = $derived(dateStringToEpoch(dateInput, nowMs));
</script>

<ToolPageShell {tool}>
	<div class="wb-panel mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3">
		<div class="flex flex-wrap items-baseline gap-3">
			<span class="text-[11px] font-medium text-[var(--text-muted)] uppercase">Now</span>
			<span class="font-mono text-lg font-semibold text-[var(--text-primary)]">{nowSeconds}</span>
			<span class="font-mono text-xs text-[var(--text-muted)]">{nowMs} ms</span>
		</div>
		<div class="flex items-center gap-1.5">
			<button type="button" onclick={() => (paused = !paused)} class="wb-btn">
				{#if paused}<Play class="h-3.5 w-3.5" /><span>Resume</span>{:else}<Pause
						class="h-3.5 w-3.5"
					/><span>Pause</span>{/if}
			</button>
			<CopyButton text={String(nowSeconds)} label="Copy s" variant="primary" />
			<CopyButton text={String(nowMs)} label="Copy ms" />
		</div>
	</div>

	<div class="grid gap-4 lg:grid-cols-2">
		<div class="wb-panel rounded-xl p-4">
			<div class="mb-2.5 text-xs font-semibold text-[var(--text-primary)]">Unix Epoch → Date</div>
			<div class="flex gap-2">
				<input
					bind:value={epochInput}
					type="text"
					aria-label="Unix timestamp"
					placeholder="1700000000"
					class="wb-input code-editor h-8 flex-1 rounded-lg px-3 text-xs"
				/>
				<UiSelect
					bind:value={unit}
					ariaLabel="Unit"
					options={[
						{ value: 'auto', label: 'Auto' },
						{ value: 'seconds', label: 'Seconds' },
						{ value: 'milliseconds', label: 'Milliseconds' },
						{ value: 'microseconds', label: 'Microseconds' }
					]}
				/>
			</div>

			{#if !fromEpoch.ok}
				<div class="mt-3 flex items-center gap-1.5 text-xs text-rose-500">
					<AlertCircle class="h-3.5 w-3.5" /><span>{fromEpoch.error}</span>
				</div>
			{:else}
				<dl class="mt-3 divide-y divide-[var(--border-hairline)] text-xs">
					<div class="flex items-center justify-between py-2">
						<dt class="text-[var(--text-muted)]">Unit</dt>
						<dd class="font-mono uppercase">{fromEpoch.value.detectedUnit}</dd>
					</div>
					<div class="flex items-center justify-between py-2">
						<dt class="text-[var(--text-muted)]">ISO-8601</dt>
						<dd class="flex items-center gap-1 font-mono">
							<span>{fromEpoch.value.isoUtc}</span><CopyButton
								text={fromEpoch.value.isoUtc}
								variant="ghost"
							/>
						</dd>
					</div>
					<div class="flex items-center justify-between py-2">
						<dt class="text-[var(--text-muted)]">UTC</dt>
						<dd class="font-mono">{fromEpoch.value.utcString}</dd>
					</div>
					<div class="flex items-center justify-between py-2">
						<dt class="text-[var(--text-muted)]">Local</dt>
						<dd class="font-mono">{fromEpoch.value.localString}</dd>
					</div>
					<div class="flex items-center justify-between py-2">
						<dt class="text-[var(--text-muted)]">Relative</dt>
						<dd>{fromEpoch.value.relative}</dd>
					</div>
				</dl>
			{/if}
		</div>

		<div class="wb-panel rounded-xl p-4">
			<div class="mb-2.5 text-xs font-semibold text-[var(--text-primary)]">
				Date / ISO-8601 → Unix Epoch
			</div>
			<div class="flex gap-2">
				<input
					bind:value={dateInput}
					type="text"
					aria-label="Date string"
					placeholder="2026-12-13T05:00:00Z"
					class="wb-input code-editor h-8 flex-1 rounded-lg px-3 text-xs"
				/>
				<button type="button" onclick={() => (dateInput = new Date().toISOString())} class="wb-btn">
					Now
				</button>
			</div>

			{#if !fromDate.ok}
				<div class="mt-3 flex items-center gap-1.5 text-xs text-rose-500">
					<AlertCircle class="h-3.5 w-3.5" /><span>{fromDate.error}</span>
				</div>
			{:else}
				<dl class="mt-3 divide-y divide-[var(--border-hairline)] text-xs">
					<div class="flex items-center justify-between py-2">
						<dt class="text-[var(--text-muted)]">Seconds</dt>
						<dd class="flex items-center gap-1 font-mono font-semibold">
							<span>{fromDate.value.epochSeconds}</span><CopyButton
								text={String(fromDate.value.epochSeconds)}
								variant="ghost"
							/>
						</dd>
					</div>
					<div class="flex items-center justify-between py-2">
						<dt class="text-[var(--text-muted)]">Milliseconds</dt>
						<dd class="flex items-center gap-1 font-mono">
							<span>{fromDate.value.epochMilliseconds}</span><CopyButton
								text={String(fromDate.value.epochMilliseconds)}
								variant="ghost"
							/>
						</dd>
					</div>
					<div class="flex items-center justify-between py-2">
						<dt class="text-[var(--text-muted)]">ISO-8601</dt>
						<dd class="font-mono">{fromDate.value.isoUtc}</dd>
					</div>
					<div class="flex items-center justify-between py-2">
						<dt class="text-[var(--text-muted)]">Relative</dt>
						<dd>{fromDate.value.relative}</dd>
					</div>
				</dl>
			{/if}
		</div>
	</div>
</ToolPageShell>
