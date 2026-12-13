<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { parseUrlString } from '#lib/tools/url-parser/engine';
	import { AlertCircle, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('url-parser')!;

	let input = $state('https://api.oxidekit.dev:8443/v1/tools?q=json%20diff&limit=20#results');
	const result = $derived(parseUrlString(input));
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex gap-2">
		<input
			bind:value={input}
			type="text"
			aria-label="URL input"
			placeholder="https://example.com/path?foo=bar"
			class="wb-input code-editor flex-1 rounded-lg px-3.5 py-2 text-xs"
		/>
		<button type="button" disabled={!input} onclick={() => (input = '')} class="wb-btn">
			<Trash2 class="h-3.5 w-3.5" />
		</button>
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
			<div class="wb-panel overflow-hidden rounded-lg">
				<div
					class="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-2 text-[11px] font-medium text-[var(--text-muted)] uppercase"
				>
					Components
				</div>
				<dl class="divide-y divide-[var(--border-hairline)] text-xs">
					{#each [['Protocol', result.value.protocol], ['Host', result.value.host], ['Hostname', result.value.hostname], ['Port', result.value.port || '(default)'], ['Pathname', result.value.pathname], ['Hash', result.value.hash || '—'], ['Origin', result.value.origin]] as [k, v] (k)}
						<div class="flex items-center justify-between gap-2 px-3.5 py-2">
							<dt class="text-[var(--text-muted)]">{k}</dt>
							<dd class="font-mono text-[var(--text-primary)]">{v}</dd>
						</div>
					{/each}
				</dl>
			</div>

			<div class="wb-panel overflow-hidden rounded-lg">
				<div
					class="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-2 text-[11px] font-medium text-[var(--text-muted)] uppercase"
				>
					Query Parameters ({result.value.params.length})
				</div>
				{#if result.value.params.length === 0}
					<div class="p-6 text-center text-xs text-[var(--text-muted)]">No query parameters.</div>
				{:else}
					<div class="divide-y divide-[var(--border-hairline)] text-xs">
						{#each result.value.params as p, i (p.key + '-' + i)}
							<div class="flex items-center justify-between gap-2 px-3.5 py-2">
								<div class="min-w-0 font-mono">
									<span class="font-semibold text-[var(--text-primary)]">{p.key}</span>
									<span class="mx-1.5 text-[var(--text-muted)]">=</span>
									<span class="break-all text-[var(--text-secondary)]">{p.value}</span>
								</div>
								<CopyButton text={p.value} variant="ghost" />
							</div>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	{/if}
</ToolPageShell>
