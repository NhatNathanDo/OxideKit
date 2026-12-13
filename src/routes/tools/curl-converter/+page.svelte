<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import {
		curlToFetch,
		curlToGo,
		curlToPhp,
		parseCurlCommand
	} from '#lib/tools/curl-converter/engine';
	import { AlertCircle, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('curl-converter')!;

	let input = $state(
		loadDraft(
			'curl-converter',
			`curl -X POST 'https://api.example.com/v1/users' \\\n  -H 'Content-Type: application/json' \\\n  -H 'Authorization: Bearer demo_token' \\\n  -d '{"name":"Maya","role":"backend"}'`
		)
	);
	$effect(() => saveDraft('curl-converter', input));
	let target = $state('fetch');

	const parsed = $derived(parseCurlCommand(input));
	const codeOutput = $derived.by(() => {
		if (!parsed.ok) return '';
		if (target === 'fetch') return curlToFetch(parsed.value);
		if (target === 'go') return curlToGo(parsed.value);
		if (target === 'php') return curlToPhp(parsed.value);
		return JSON.stringify(parsed.value, null, 2);
	});
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<UiTabs
			bind:value={target}
			items={[
				{ value: 'fetch', label: 'JS Fetch' },
				{ value: 'go', label: 'Go' },
				{ value: 'php', label: 'PHP' },
				{ value: 'parsed', label: 'Parsed JSON' }
			]}
		/>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={() =>
					(input = `curl -X GET 'https://api.github.com/repos/sveltejs/kit' -H 'Accept: application/vnd.github+json'`)}
				class="wb-btn"
			>
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<CopyButton text={codeOutput} variant="primary" />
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
		<WorkbenchCard title="cURL Command" label="SHELL" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="cURL command"
				placeholder="Paste curl command..."
				class="code-editor min-h-[380px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if input.trim() && !parsed.ok}
					<span class="inline-flex items-center gap-1 text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{parsed.error}
					</span>
				{:else if parsed.ok}
					<span class="font-mono text-emerald-500">{parsed.value.method} · {parsed.value.url}</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="Generated Code" label={target.toUpperCase()}>
			{#snippet actions()}<CopyButton text={codeOutput} variant="ghost" />{/snippet}
			<textarea
				readonly
				value={codeOutput}
				spellcheck="false"
				aria-label="Generated code"
				placeholder="Output..."
				class="code-editor min-h-[380px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
