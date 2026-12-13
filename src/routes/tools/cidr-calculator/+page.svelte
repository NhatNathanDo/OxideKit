<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { calculateCidr } from '#lib/tools/cidr-calculator/engine';
	import { AlertCircle } from '@lucide/svelte';

	const tool = getToolBySlug('cidr-calculator')!;

	let input = $state(loadDraft('cidr', '192.168.1.0/24'));
	$effect(() => saveDraft('cidr', input));

	const result = $derived(calculateCidr(input));
	const data = $derived(result.ok ? result.value : null);
</script>

<ToolPageShell {tool}>
	<div class="mb-5 flex flex-wrap items-center gap-2">
		<input
			bind:value={input}
			type="text"
			aria-label="IPv4 CIDR"
			placeholder="192.168.1.0/24"
			class="wb-input code-editor h-9 w-full max-w-sm rounded-lg px-3.5 text-sm"
		/>
		{#each ['10.0.0.0/16', '172.16.0.0/20', '192.168.1.0/24', '10.0.1.0/28'] as preset (preset)}
			<button type="button" onclick={() => (input = preset)} class="wb-btn font-mono">
				{preset}
			</button>
		{/each}
	</div>

	{#if !data}
		<div
			role="alert"
			class="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-500"
		>
			<AlertCircle class="h-4 w-4 shrink-0" /><span>{result.ok ? '' : result.error}</span>
		</div>
	{:else}
		<WorkbenchCard title="Subnet Breakdown" label={data.cidr}>
			{#snippet actions()}
				<span class="text-[11px] {data.isPrivate ? 'text-emerald-500' : 'text-sky-400'}">
					{data.isPrivate ? 'Private RFC 1918' : 'Public IPv4'}
				</span>
			{/snippet}
			<dl class="divide-y divide-[var(--border-hairline)] text-xs">
				{#each [['Network Address', data.networkAddress], ['Broadcast Address', data.broadcastAddress], ['Subnet Mask', data.netmask], ['Wildcard Mask', data.wildcardMask], ['First Usable Host', data.firstUsable], ['Last Usable Host', data.lastUsable], ['Usable Hosts', data.usableHosts.toLocaleString()], ['Total Addresses', data.totalHosts.toLocaleString()]] as [label, val] (label)}
					<div class="flex items-center justify-between gap-2 px-4 py-2.5">
						<dt class="text-[var(--text-muted)]">{label}</dt>
						<dd class="flex items-center gap-1.5 font-mono text-[var(--text-primary)]">
							<span>{val}</span>
							<CopyButton text={val} variant="ghost" />
						</dd>
					</div>
				{/each}
			</dl>
		</WorkbenchCard>
	{/if}
</ToolPageShell>
