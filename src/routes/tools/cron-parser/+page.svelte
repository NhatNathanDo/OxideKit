<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { parseCronExpression } from '#lib/tools/cron-parser/engine';
	import { AlertCircle } from '@lucide/svelte';

	const tool = getToolBySlug('cron-parser')!;

	let expression = $state('*/15 * * * *');

	const PRESETS = [
		{ label: 'Every 5 min', expr: '*/5 * * * *' },
		{ label: 'Every 15 min', expr: '*/15 * * * *' },
		{ label: 'Hourly', expr: '0 * * * *' },
		{ label: 'Daily 09:00', expr: '0 9 * * *' },
		{ label: 'Weekdays 08:30', expr: '30 8 * * 1-5' }
	];

	const result = $derived(parseCronExpression(expression));
</script>

<ToolPageShell {tool}>
	<div class="wb-panel mb-4 rounded-lg p-4">
		<input
			bind:value={expression}
			type="text"
			aria-label="Cron expression"
			placeholder="* * * * *"
			class="wb-input code-editor w-full rounded-md px-3.5 py-2.5 text-base tracking-wider"
		/>
		<div class="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
			<span class="text-[11px] text-[var(--text-muted)]">Presets:</span>
			{#each PRESETS as p (p.label)}
				<button
					type="button"
					onclick={() => (expression = p.expr)}
					class="cursor-pointer rounded px-2 py-0.5 text-[11px] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
				>
					{p.label}
				</button>
			{/each}
		</div>
	</div>

	{#if !result.ok}
		<div
			role="alert"
			class="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-500"
		>
			<AlertCircle class="h-4 w-4 shrink-0" /><span>{result.error}</span>
		</div>
	{:else}
		<div class="grid gap-4 lg:grid-cols-2">
			<div class="wb-panel rounded-lg p-4">
				<div class="text-[11px] font-medium text-[var(--text-muted)] uppercase">Summary</div>
				<div class="mt-1 text-base font-medium text-[var(--text-primary)]">
					{result.value.summary}
				</div>

				<div class="mt-4 grid grid-cols-5 gap-2 text-center font-mono">
					{#each [['Min', result.value.fields.minute], ['Hour', result.value.fields.hour], ['Day', result.value.fields.dayOfMonth], ['Mon', result.value.fields.month], ['Dow', result.value.fields.dayOfWeek]] as [lbl, val] (lbl)}
						<div
							class="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2"
						>
							<div class="text-sm font-semibold">{val}</div>
							<div class="mt-0.5 text-[10px] text-[var(--text-muted)]">{lbl}</div>
						</div>
					{/each}
				</div>
			</div>

			<div class="wb-panel overflow-hidden rounded-lg">
				<div
					class="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2 text-[11px] font-medium text-[var(--text-muted)] uppercase"
				>
					Next 5 Runs (UTC)
				</div>
				<ol class="divide-y divide-[var(--border-hairline)] font-mono text-xs">
					{#each result.value.nextRuns as run, i (run)}
						<li class="flex items-center justify-between px-4 py-2">
							<span class="text-[var(--text-muted)]">#{i + 1}</span>
							<span>{run}</span>
						</li>
					{/each}
				</ol>
			</div>
		</div>
	{/if}
</ToolPageShell>
