<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { dockerRunToCompose } from '#lib/tools/docker-compose/engine';
	import { Check, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('docker-compose')!;

	const SAMPLE = `docker run -d --name postgres-db \\
  -p 5432:5432 \\
  -e POSTGRES_USER=admin \\
  -e POSTGRES_PASSWORD=dev_only_pass \\
  -e POSTGRES_DB=oxidekit \\
  -v pgdata:/var/lib/postgresql/data \\
  --restart unless-stopped \\
  postgres:16-alpine`;

	let input = $state(loadDraft('docker-compose', SAMPLE));
	$effect(() => saveDraft('docker-compose', input));

	const result = $derived(dockerRunToCompose(input));
	const output = $derived(result.ok ? result.value : '');
</script>

<ToolPageShell {tool}>
	<div class="mb-5 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-1.5">
			<button type="button" onclick={() => (input = SAMPLE)} class="wb-btn">
				<FileCode2 class="h-3.5 w-3.5" /><span>Postgres</span>
			</button>
			<button
				type="button"
				onclick={() =>
					(input =
						'docker run -d --name redis-cache -p 6379:6379 --restart always redis:7-alpine redis-server --appendonly yes')}
				class="wb-btn"
			>
				<span>Redis</span>
			</button>
		</div>
		<div class="flex items-center gap-1.5">
			<CopyButton text={output} variant="primary" />
			<UiTooltip text="Clear">
				<button
					type="button"
					onclick={() => (input = '')}
					aria-label="Clear command"
					class="wb-icon-btn"
				>
					<Trash2 class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
		</div>
	</div>

	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard title="docker run Command" label="CLI" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="docker run command"
				placeholder="docker run -d -p 8080:80 nginx:alpine"
				class="code-editor min-h-[380px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if !result.ok}
					<span class="text-rose-500">{result.error}</span>
				{:else if output}
					<span class="inline-flex items-center gap-1 text-emerald-500">
						<Check class="h-3.5 w-3.5" /> Parsed docker run flags
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Waiting for command</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="docker-compose.yml" label="YAML">
			{#snippet actions()}
				<CopyButton text={output} variant="ghost" />
			{/snippet}
			<textarea
				readonly
				value={output}
				aria-label="docker-compose.yml output"
				class="code-editor min-h-[380px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
