<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { envToJson, jsonToEnv } from '#lib/tools/env-json/engine';
	import { AlertCircle, ArrowLeftRight, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('env-json')!;

	let input = $state(loadDraft('env-json'));
	let direction = $state('env-to-json');

	$effect(() => saveDraft('env-json', input));

	const result = $derived(direction === 'env-to-json' ? envToJson(input) : jsonToEnv(input));

	function swap() {
		if (!result.ok || !result.value) return;
		input = result.value;
		direction = direction === 'env-to-json' ? 'json-to-env' : 'env-to-json';
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<UiTabs
			bind:value={direction}
			items={[
				{ value: 'env-to-json', label: '.env → JSON' },
				{ value: 'json-to-env', label: 'JSON → .env' }
			]}
		/>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={() =>
					(input =
						direction === 'env-to-json'
							? '# App config\nPORT=3000\nAPP_NAME="DevSpace Local"\nDEBUG=true'
							: '{\n  "PORT": "3000",\n  "APP_NAME": "DevSpace Local",\n  "DEBUG": true\n}')}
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
			title={direction === 'env-to-json' ? '.env File' : 'JSON Object'}
			label={direction === 'env-to-json' ? 'ENV' : 'JSON'}
			showIcon
		>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Input"
				placeholder="Paste .env or JSON..."
				class="code-editor min-h-[380px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="inline-flex items-center gap-1 font-mono text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{result.error}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Supports comments & export prefixes</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard
			title={direction === 'env-to-json' ? 'JSON Output' : '.env Output'}
			label={direction === 'env-to-json' ? 'JSON' : 'ENV'}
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
				class="code-editor min-h-[380px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
