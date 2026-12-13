<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import JsonTreeNodeView from '#lib/components/tools/JsonTreeNodeView.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { parseJsonTree } from '#lib/tools/json-tree/engine';
	import { AlertCircle, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('json-tree')!;

	let input = $state(
		loadDraft(
			'json-tree',
			JSON.stringify(
				{
					service: 'devspace',
					meta: { version: 2, local: true },
					users: [
						{ id: 1, email: 'maya@devspace.dev', roles: ['admin', 'dev'] },
						{ id: 2, email: 'liam@devspace.dev', roles: ['dev'] }
					]
				},
				null,
				2
			)
		)
	);
	let selectedPath = $state('$');

	$effect(() => saveDraft('json-tree', input));

	const tree = $derived(parseJsonTree(input));

	async function handleSelectPath(path: string) {
		selectedPath = path;
		try {
			await navigator.clipboard.writeText(path);
		} catch {
			// ignore
		}
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex items-center gap-2 font-mono text-xs">
			<span class="text-[var(--text-muted)]">JSONPath:</span>
			<code
				class="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-emerald-500"
			>
				{selectedPath}
			</code>
			<CopyButton text={selectedPath} variant="ghost" />
		</div>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={() =>
					(input = JSON.stringify({ data: { items: [{ id: 'a1', price: 19.99 }] } }, null, 2))}
				class="wb-btn"
			>
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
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
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Raw JSON" label="JSON" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Raw JSON"
				placeholder="Paste JSON..."
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !tree.ok}
					<span class="inline-flex items-center gap-1 font-mono text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{tree.error}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Click any node key to copy its JSONPath</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="Interactive Tree" label="EXPLORER">
			<div class="max-h-[460px] flex-1 overflow-auto p-3">
				{#if tree.ok}
					<JsonTreeNodeView node={tree.value} onSelectPath={handleSelectPath} />
				{:else}
					<div class="py-12 text-center text-xs text-[var(--text-muted)]">
						Valid JSON required to render tree.
					</div>
				{/if}
			</div>
		</WorkbenchCard>
	</div>
</ToolPageShell>
