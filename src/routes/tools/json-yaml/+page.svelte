<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { jsonToYaml, yamlToJson } from '#lib/tools/json-yaml/engine';
	import { downloadTextFile } from '#lib/utils/file';
	import { AlertCircle, ArrowLeftRight, Download, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('json-yaml')!;

	let input = $state(loadDraft('json-yaml'));
	$effect(() => saveDraft('json-yaml', input));
	let direction = $state('json-to-yaml');
	let indent = $state('2');

	const indentNum: 2 | 4 = $derived(indent === '4' ? 4 : 2);
	const result = $derived(
		direction === 'json-to-yaml'
			? jsonToYaml(input, { indent: indentNum })
			: yamlToJson(input, { indent: indentNum })
	);

	function swap() {
		if (!result.ok || !result.value) return;
		input = result.value;
		direction = direction === 'json-to-yaml' ? 'yaml-to-json' : 'json-to-yaml';
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex items-center gap-2">
			<UiTabs
				bind:value={direction}
				items={[
					{ value: 'json-to-yaml', label: 'JSON → YAML' },
					{ value: 'yaml-to-json', label: 'YAML → JSON' }
				]}
			/>
			<UiSelect
				bind:value={indent}
				ariaLabel="Indent"
				options={[
					{ value: '2', label: '2 spaces' },
					{ value: '4', label: '4 spaces' }
				]}
			/>
		</div>
		<div class="flex flex-wrap items-center gap-1.5">
			<button
				type="button"
				onclick={() =>
					(input =
						direction === 'json-to-yaml'
							? JSON.stringify(
									{
										apiVersion: 'v1',
										kind: 'Service',
										metadata: { name: 'devspace' },
										ports: [80, 443]
									},
									null,
									2
								)
							: 'apiVersion: v1\nkind: Service\nmetadata:\n  name: devspace\nports:\n  - 80\n  - 443\n')}
				class="wb-btn"
			>
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<UiTooltip text="Swap">
				<button
					type="button"
					disabled={!result.ok || !result.value}
					aria-label="Swap"
					onclick={swap}
					class="wb-icon-btn"
				>
					<ArrowLeftRight class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
			<UiTooltip text="Download">
				<button
					type="button"
					disabled={!result.ok || !result.value}
					aria-label="Download"
					onclick={() =>
						result.ok &&
						downloadTextFile(
							result.value,
							direction === 'json-to-yaml' ? 'config.yaml' : 'config.json'
						)}
					class="wb-icon-btn"
				>
					<Download class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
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
		<WorkbenchCard
			title={direction === 'json-to-yaml' ? 'Source JSON' : 'Source YAML'}
			label={direction === 'json-to-yaml' ? 'JSON' : 'YAML'}
			showIcon
		>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Source"
				placeholder="Paste source..."
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="inline-flex items-center gap-1 font-mono text-rose-500">
						<AlertCircle class="h-3.5 w-3.5 shrink-0" />
						{#if result.line}Line {result.line}, Col {result.column}:
						{/if}{result.error}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Safe YAML schema</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard
			title={direction === 'json-to-yaml' ? 'Output YAML' : 'Output JSON'}
			label={direction === 'json-to-yaml' ? 'YAML' : 'JSON'}
		>
			{#snippet actions()}<CopyButton
					text={result.ok ? result.value : ''}
					variant="ghost"
				/>{/snippet}
			<textarea
				readonly
				value={result.ok ? result.value : ''}
				spellcheck="false"
				aria-label="Output"
				placeholder="Output..."
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
