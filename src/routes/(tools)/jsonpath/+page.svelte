<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { evaluateJsonPath } from '#lib/tools/jsonpath/engine';
	import { AlertCircle, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('jsonpath')!;

	const SAMPLE_JSON = JSON.stringify(
		{
			service: 'oxidekit-api',
			endpoints: [
				{ path: '/v1/users', method: 'GET', latencyMs: 18, public: false },
				{ path: '/v1/health', method: 'GET', latencyMs: 4, public: true },
				{ path: '/v1/tokens', method: 'POST', latencyMs: 62, public: false },
				{ path: '/v1/status', method: 'GET', latencyMs: 9, public: true }
			]
		},
		null,
		2
	);

	let jsonInput = $state(SAMPLE_JSON);
	let query = $state('$.endpoints[?(@.latencyMs < 20 && @.public == true)].path');

	const QUICK_QUERIES = [
		'$.endpoints[*].path',
		'$.endpoints[-1]',
		'$.endpoints[0:2].path',
		'$..latencyMs',
		'$.endpoints[?(@.latencyMs < 20 && @.public == true)].path'
	];

	const result = $derived(evaluateJsonPath(jsonInput, query));
</script>

<ToolPageShell {tool}>
	<div class="mb-4 space-y-2.5">
		<div class="flex flex-wrap items-center gap-2">
			<input
				bind:value={query}
				type="text"
				spellcheck="false"
				aria-label="JSONPath expression"
				placeholder="$.store.books[*].title"
				class="wb-input code-editor h-9 min-w-[260px] flex-1 rounded-lg px-3 text-xs"
			/>
			<button
				type="button"
				onclick={() => {
					jsonInput = SAMPLE_JSON;
					query = '$.endpoints[?(@.latencyMs < 20 && @.public == true)].path';
				}}
				class="wb-btn"
			>
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<CopyButton text={result.ok ? result.value.formattedValues : ''} variant="primary" />
			<UiTooltip text="Clear">
				<button
					type="button"
					disabled={!jsonInput}
					aria-label="Clear"
					onclick={() => (jsonInput = '')}
					class="wb-icon-btn"
				>
					<Trash2 class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
		</div>

		<div class="flex flex-wrap items-center gap-1.5">
			<span class="text-[11px] text-[var(--text-muted)]">Examples:</span>
			{#each QUICK_QUERIES as q (q)}
				<button
					type="button"
					onclick={() => (query = q)}
					class="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
				>
					{q}
				</button>
			{/each}
		</div>
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard title="JSON Document" label="JSON" showIcon>
			<textarea
				bind:value={jsonInput}
				spellcheck="false"
				aria-label="JSON document"
				placeholder="Paste JSON payload..."
				class="code-editor min-h-[400px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="inline-flex items-center gap-1 font-mono text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{result.error}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">
						Supports *, .., [start:end], [-1], and [?(@.field == value)]
					</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard
			title="Matched Output"
			label={result.ok ? `${result.value.count} MATCHES` : 'ERROR'}
		>
			{#snippet actions()}
				<CopyButton text={result.ok ? result.value.formattedValues : ''} variant="ghost" />
			{/snippet}
			<textarea
				readonly
				value={result.ok ? result.value.formattedValues : ''}
				spellcheck="false"
				aria-label="Matched JSON values"
				class="code-editor min-h-[300px] w-full flex-1 resize-none bg-transparent p-3.5 text-[var(--text-primary)] outline-none"
			></textarea>
			{#snippet footer()}
				{#if result.ok && result.value.matches.length > 0}
					<span class="truncate font-mono text-[11px] text-[var(--text-muted)]">
						Paths: {result.value.matches
							.slice(0, 4)
							.map((m) => m.path)
							.join(', ')}{result.value.matches.length > 4 ? ' …' : ''}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">No matching nodes</span>
				{/if}
			{/snippet}
		</WorkbenchCard>
	</div>
</ToolPageShell>
