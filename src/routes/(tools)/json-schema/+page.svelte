<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { generateJsonSchema } from '#lib/tools/json-schema/engine';
	import { Check, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('json-schema')!;

	const SAMPLE = JSON.stringify(
		{
			id: '550e8400-e29b-41d4-a716-446655440000',
			email: 'ops@oxidekit.dev',
			homepage: 'https://oxidekit.vercel.app',
			createdAt: '2026-12-13T07:00:00Z',
			active: true,
			roles: ['admin', 'maintainer']
		},
		null,
		2
	);

	let input = $state(loadDraft('json-schema', SAMPLE));
	let title = $state('Account');
	let requireAll = $state(true);
	let allowAdditional = $state(false);
	let detectFormats = $state(true);
	$effect(() => saveDraft('json-schema', input));

	const result = $derived(
		generateJsonSchema(input, { title, requireAll, allowAdditional, detectFormats })
	);
	const output = $derived(result.ok ? result.value : '');
</script>

<ToolPageShell {tool}>
	<div class="mb-5 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-3">
			<input
				bind:value={title}
				type="text"
				aria-label="Schema title"
				placeholder="Root title"
				class="wb-input h-8 w-36 rounded-lg px-2.5 font-mono text-xs"
			/>
			<UiSwitch bind:checked={requireAll} label="Required" />
			<UiSwitch bind:checked={detectFormats} label="Formats" />
			<UiSwitch bind:checked={allowAdditional} label="Additional props" />
		</div>
		<div class="flex items-center gap-1.5">
			<button type="button" onclick={() => (input = SAMPLE)} class="wb-btn">
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<CopyButton text={output} variant="primary" />
			<UiTooltip text="Clear">
				<button
					type="button"
					onclick={() => (input = '')}
					aria-label="Clear input"
					class="wb-icon-btn"
				>
					<Trash2 class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
		</div>
	</div>

	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Sample JSON" label="JSON" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Sample JSON input"
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="text-rose-500">{result.error}</span>
				{:else if input.trim()}
					<span class="inline-flex items-center gap-1 text-emerald-500">
						<Check class="h-3.5 w-3.5" /> Valid JSON
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Waiting for input</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="JSON Schema" label="DRAFT 2020-12">
			{#snippet actions()}
				<CopyButton text={output} variant="ghost" />
			{/snippet}
			<textarea
				readonly
				value={output}
				aria-label="Generated JSON Schema"
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
