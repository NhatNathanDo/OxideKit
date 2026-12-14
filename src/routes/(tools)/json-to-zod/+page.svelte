<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { jsonToZod } from '#lib/tools/json-to-zod/engine';
	import { AlertCircle, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('json-to-zod')!;

	let input = $state('');
	let rootName = $state('ApiResponseSchema');
	let exportSchema = $state(true);
	let includeType = $state(true);
	let inferFormats = $state(true);
	let strictObjects = $state(false);

	const result = $derived(
		jsonToZod(input, {
			rootName,
			exportSchema,
			includeType,
			inferFormats,
			strictObjects
		})
	);

	function loadSample() {
		input = JSON.stringify(
			{
				id: '550e8400-e29b-41d4-a716-446655440000',
				email: 'maya@oxidekit.dev',
				homepage: 'https://oxidekit.vercel.app',
				createdAt: '2026-12-14T10:00:00Z',
				plan: 'pro',
				seats: 5,
				members: [
					{ name: 'Maya', role: 'owner', active: true },
					{ name: 'Liam', role: 'editor', active: true, invitedBy: null }
				]
			},
			null,
			2
		);
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-3">
			<label class="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
				<span>Schema</span>
				<input
					bind:value={rootName}
					type="text"
					class="wb-input code-editor h-8 w-40 rounded-lg px-2.5 text-xs"
				/>
			</label>
			<UiSwitch bind:checked={inferFormats} label="Format refinements" />
			<UiSwitch bind:checked={includeType} label="z.infer type" />
			<UiSwitch bind:checked={strictObjects} label=".strict()" />
			<UiSwitch bind:checked={exportSchema} label="export" />
		</div>

		<div class="flex items-center gap-1.5">
			<button type="button" onclick={loadSample} class="wb-btn">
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
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="inline-flex items-center gap-1 font-mono text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{result.error}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">
						Auto-detects UUID, email, URL, ISO datetime, nullable & optional keys
					</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="Zod Schema" label="ZOD / TS">
			{#snippet actions()}
				<CopyButton text={result.ok ? result.value : ''} variant="ghost" />
			{/snippet}
			<textarea
				readonly
				value={result.ok ? result.value : ''}
				spellcheck="false"
				aria-label="Zod schema output"
				placeholder="Generated Zod schema appears here..."
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-3.5 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
