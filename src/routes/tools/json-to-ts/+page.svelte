<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { jsonToTypeScript } from '#lib/tools/json-to-ts/engine';
	import { AlertCircle, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('json-to-ts')!;

	let input = $state(loadDraft('json-to-ts'));
	let rootName = $state('ApiResponse');
	let exportTypes = $state(true);

	$effect(() => saveDraft('json-to-ts', input));

	const result = $derived(jsonToTypeScript(input, { rootName, exportTypes }));
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2.5">
			<label class="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
				<span>Root</span>
				<input
					bind:value={rootName}
					type="text"
					class="wb-input code-editor h-8 w-36 rounded-lg px-2.5 text-xs"
				/>
			</label>
			<UiSwitch bind:checked={exportTypes} label="export" />
		</div>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={() =>
					(input = JSON.stringify(
						{
							id: 42,
							status: 'ok',
							users: [
								{ id: 1, name: 'Maya', admin: true },
								{ id: 2, name: 'Liam' }
							]
						},
						null,
						2
					))}
				class="wb-btn"
			>
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<CopyButton text={result.ok ? result.value : ''} variant="primary" />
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
		<WorkbenchCard title="Input JSON" label="JSON" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Input JSON"
				placeholder="Paste JSON payload..."
				class="code-editor min-h-[400px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="inline-flex items-center gap-1 font-mono text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{result.error}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Auto-detects nested & optional keys</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="TypeScript Interfaces" label="TYPESCRIPT">
			{#snippet actions()}<CopyButton
					text={result.ok ? result.value : ''}
					variant="ghost"
				/>{/snippet}
			<textarea
				readonly
				value={result.ok ? result.value : ''}
				spellcheck="false"
				aria-label="TypeScript output"
				placeholder="Generated interfaces..."
				class="code-editor min-h-[400px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
