<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { parseHttpHeaders } from '#lib/tools/http-headers/engine';
	import { AlertCircle, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('http-headers')!;

	const SAMPLE = `HTTP/2 200 OK\nContent-Type: application/json; charset=utf-8\nCache-Control: public, max-age=3600\nStrict-Transport-Security: max-age=63072000; includeSubDomains\nX-Content-Type-Options: nosniff\nAccess-Control-Allow-Origin: *`;

	let input = $state(loadDraft('http-headers', SAMPLE));
	$effect(() => saveDraft('http-headers', input));

	const result = $derived(parseHttpHeaders(input));
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex items-center justify-end gap-1.5">
		<button type="button" onclick={() => (input = SAMPLE)} class="wb-btn">
			<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
		</button>
		<CopyButton
			text={result.ok
				? JSON.stringify(Object.fromEntries(result.value.map((h) => [h.name, h.value])), null, 2)
				: ''}
			label="Copy JSON"
			variant="primary"
		/>
		<UiTooltip text="Clear">
			<button
				type="button"
				disabled={!input}
				aria-label="Clear"
				onclick={() => (input = '')}
				class="wb-icon-btn"
			>
				<Trash2 class="h-3.5 w-3.5" />
			</button>
		</UiTooltip>
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Raw HTTP Headers" label="RAW" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Raw HTTP headers"
				placeholder="Paste HTTP headers..."
				class="code-editor min-h-[360px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="inline-flex items-center gap-1 text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{result.error}
					</span>
				{:else}
					<span class="font-mono text-[11px] text-[var(--text-muted)]">
						{result.value.length} headers
					</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="Parsed Headers" label="INSPECTOR">
			<div class="max-h-[420px] flex-1 divide-y divide-[var(--border-hairline)] overflow-auto">
				{#if result.ok && result.value.length > 0}
					{#each result.value as h, i (h.name + '-' + i)}
						<div class="p-3">
							<div class="flex items-center justify-between gap-2">
								<span class="font-mono text-xs font-semibold text-emerald-500">{h.name}</span>
								<CopyButton text={h.value} variant="ghost" />
							</div>
							<div class="code-editor mt-0.5 text-xs break-all text-[var(--text-primary)]">
								{h.value}
							</div>
							{#if h.hint}
								<p class="mt-1 text-[11px] text-[var(--text-muted)]">{h.hint}</p>
							{/if}
						</div>
					{/each}
				{:else}
					<div class="py-12 text-center text-xs text-[var(--text-muted)]">
						Paste HTTP headers on the left.
					</div>
				{/if}
			</div>
		</WorkbenchCard>
	</div>
</ToolPageShell>
