<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import JsonCodeEditor from '#lib/components/tools/JsonCodeEditor.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { jsonToModel, type ModelLanguage } from '#lib/tools/json-to-model/engine';
	import { AlertCircle, FileCode2 } from '@lucide/svelte';

	const tool = getToolBySlug('json-to-model')!;

	let input = $state(
		'{\n  "userId": 42,\n  "email": "maya@oxidekit.dev",\n  "active": true,\n  "roles": ["admin", "dev"]\n}'
	);
	let lang = $state('go');
	let rootName = $state('User');

	const result = $derived(jsonToModel(input, lang as ModelLanguage, rootName));
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<UiTabs
				bind:value={lang}
				items={[
					{ value: 'go', label: 'Go Struct' },
					{ value: 'rust', label: 'Rust Serde' },
					{ value: 'python-pydantic', label: 'Python Pydantic' },
					{ value: 'python-dataclass', label: 'Python Dataclass' }
				]}
			/>
			<input
				bind:value={rootName}
				type="text"
				aria-label="Root type name"
				placeholder="Root name"
				class="wb-input code-editor h-8 w-32 rounded-lg px-2.5 text-xs"
			/>
		</div>

		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={() =>
					(input =
						'{\n  "id": "ord_123",\n  "total": 99.5,\n  "paid": true,\n  "items": [{ "sku": "A1", "qty": 2 }]\n}')}
				class="wb-btn"
			>
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<CopyButton text={result.ok ? result.value : ''} variant="primary" />
		</div>
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Input JSON" label="JSON" showIcon>
			<JsonCodeEditor bind:value={input} ariaLabel="Input JSON" placeholder="Paste JSON..." />
			{#snippet footer()}
				{#if !result.ok}
					<span class="inline-flex items-center gap-1 font-mono text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{result.error}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Valid JSON</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="Generated Model" label={lang.toUpperCase()}>
			{#snippet actions()}
				<CopyButton text={result.ok ? result.value : ''} variant="ghost" />
			{/snippet}
			<textarea
				readonly
				value={result.ok ? result.value : ''}
				spellcheck="false"
				aria-label="Generated code"
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
