<script lang="ts">
	import { browser } from '$app/env';
	import { ToggleGroup } from 'bits-ui';
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { evaluateRegexSync, type RegexTestOutput } from '#lib/tools/regex-tester/engine';
	import RegexWorker from '#lib/tools/regex-tester/worker?worker';
	import type { ToolResult } from '#lib/tools/types';
	import { AlertCircle, Loader2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('regex-tester')!;

	let pattern = $state(
		loadDraft('regex-tester:pattern', '(?<user>[\\w.-]+)@(?<domain>[\\w-]+\\.[a-z]{2,})')
	);
	let activeFlags = $state<string[]>(['g', 'i']);
	let testText = $state(
		loadDraft(
			'regex-tester:text',
			'Contact maya.chen@oxidekit.dev or support@example.org for API onboarding.\nInvalid: not-an-email@localhost'
		)
	);
	let replacement = $state(loadDraft('regex-tester:replace'));

	$effect(() => saveDraft('regex-tester:pattern', pattern));
	$effect(() => saveDraft('regex-tester:text', testText));
	$effect(() => saveDraft('regex-tester:replace', replacement));

	let running = $state(false);
	let output = $state<RegexTestOutput>({ matches: [], truncated: false });
	let errorMsg = $state('');

	const flags = $derived(activeFlags.join(''));
	const ALL_FLAGS = ['g', 'i', 'm', 's', 'u'] as const;

	const PRESETS = [
		{
			name: 'Email',
			pattern: '(?<user>[\\w.-]+)@(?<domain>[\\w-]+\\.[a-z]{2,})',
			flags: ['g', 'i']
		},
		{ name: 'URL', pattern: 'https?:\\/\\/[\\w.-]+(?:\\/[\\w./?%&=-]*)?', flags: ['g', 'i'] },
		{ name: 'IPv4', pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', flags: ['g'] },
		{
			name: 'UUID',
			pattern: '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}',
			flags: ['g', 'i']
		}
	];

	$effect(() => {
		const p = pattern;
		const f = flags;
		const t = testText;
		const r = replacement;

		if (!browser) return;
		if (!p) {
			output = { matches: [], truncated: false };
			errorMsg = '';
			running = false;
			return;
		}

		let active = true;
		let worker: Worker | undefined;
		let timeoutId: ReturnType<typeof setTimeout> | undefined;

		const debounceId = setTimeout(() => {
			if (!active) return;
			running = true;
			errorMsg = '';

			try {
				worker = new RegexWorker();
			} catch {
				const syncRes = evaluateRegexSync({ pattern: p, flags: f, text: t, replacement: r });
				running = false;
				if (syncRes.ok) output = syncRes.value;
				else {
					output = { matches: [], truncated: false };
					errorMsg = syncRes.error;
				}
				return;
			}

			timeoutId = setTimeout(() => {
				if (!active) return;
				worker?.terminate();
				running = false;
				output = { matches: [], truncated: false };
				errorMsg = 'Timed out after 2,000ms (possible ReDoS catastrophic backtracking).';
			}, 2000);

			worker.onmessage = (event: MessageEvent<ToolResult<RegexTestOutput>>) => {
				if (!active) return;
				clearTimeout(timeoutId);
				worker?.terminate();
				running = false;
				const res = event.data;
				if (res.ok) {
					output = res.value;
					errorMsg = '';
				} else {
					output = { matches: [], truncated: false };
					errorMsg = res.error;
				}
			};

			worker.onerror = () => {
				if (!active) return;
				clearTimeout(timeoutId);
				worker?.terminate();
				const syncRes = evaluateRegexSync({ pattern: p, flags: f, text: t, replacement: r });
				running = false;
				if (syncRes.ok) {
					output = syncRes.value;
					errorMsg = '';
				} else {
					output = { matches: [], truncated: false };
					errorMsg = syncRes.error;
				}
			};

			worker.postMessage({ pattern: p, flags: f, text: t, replacement: r });
		}, 90);

		return () => {
			active = false;
			clearTimeout(debounceId);
			clearTimeout(timeoutId);
			worker?.terminate();
		};
	});

	const highlightedSegments = $derived.by(() => {
		if (!testText || output.matches.length === 0) {
			return [{ text: testText, matched: false }];
		}
		const segs: Array<{ text: string; matched: boolean }> = [];
		let cursor = 0;
		for (const m of output.matches) {
			if (m.index < cursor) continue;
			if (m.index > cursor) segs.push({ text: testText.slice(cursor, m.index), matched: false });
			if (m.end > m.index) segs.push({ text: testText.slice(m.index, m.end), matched: true });
			cursor = Math.max(cursor, m.end);
		}
		if (cursor < testText.length) segs.push({ text: testText.slice(cursor), matched: false });
		return segs;
	});
</script>

<ToolPageShell {tool}>
	<!-- Pattern Bar -->
	<div class="wb-panel mb-5 rounded-xl p-3">
		<div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
			<div class="wb-input flex flex-1 items-center rounded-lg px-3">
				<span class="font-mono text-sm text-[var(--text-muted)]">/</span>
				<input
					bind:value={pattern}
					type="text"
					aria-label="Regular expression pattern"
					placeholder="Enter regex pattern..."
					class="code-editor w-full bg-transparent px-2 py-2 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
				/>
				<span class="font-mono text-xs text-[var(--text-muted)]">/{flags}</span>
			</div>

			<div class="flex items-center gap-1.5">
				<ToggleGroup.Root
					type="multiple"
					bind:value={activeFlags}
					aria-label="Regex flags"
					class="inline-flex h-8 items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-well)] p-0.5"
				>
					{#each ALL_FLAGS as f (f)}
						<ToggleGroup.Item
							value={f}
							class="inline-flex h-full w-7 cursor-pointer items-center justify-center rounded-md font-mono text-xs font-medium text-[var(--text-secondary)] transition-all hover:text-[var(--text-primary)] data-[state=on]:bg-[var(--bg-elevated)] data-[state=on]:text-[var(--text-primary)]"
						>
							{f}
						</ToggleGroup.Item>
					{/each}
				</ToggleGroup.Root>

				{#if running}
					<Loader2 class="h-3.5 w-3.5 animate-spin text-[var(--text-muted)]" />
				{/if}

				<UiTooltip text="Clear">
					<button
						type="button"
						aria-label="Clear"
						onclick={() => {
							pattern = '';
							testText = '';
							replacement = '';
						}}
						class="wb-icon-btn"
					>
						<Trash2 class="h-3.5 w-3.5" />
					</button>
				</UiTooltip>
			</div>
		</div>

		<div class="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
			<div class="flex flex-wrap items-center gap-1.5">
				<span class="text-[11px] text-[var(--text-muted)]">Presets:</span>
				{#each PRESETS as preset (preset.name)}
					<button
						type="button"
						onclick={() => {
							pattern = preset.pattern;
							activeFlags = [...preset.flags];
						}}
						class="cursor-pointer rounded-md px-2 py-0.5 text-[11px] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
					>
						{preset.name}
					</button>
				{/each}
			</div>
			{#if errorMsg}
				<span class="inline-flex items-center gap-1 font-mono text-[11px] text-rose-500">
					<AlertCircle class="h-3.5 w-3.5" />{errorMsg}
				</span>
			{:else}
				<span class="font-mono text-[11px] text-emerald-500">
					{output.matches.length} match{output.matches.length === 1 ? '' : 'es'}
				</span>
			{/if}
		</div>
	</div>

	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Test String" label="INPUT" showIcon>
			<textarea
				bind:value={testText}
				spellcheck="false"
				aria-label="Test string"
				placeholder="Paste text to match..."
				class="code-editor min-h-[240px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				<input
					bind:value={replacement}
					type="text"
					aria-label="Replacement template"
					placeholder="Optional replacement (e.g. [$1] or $<user>)"
					class="wb-input code-editor h-8 w-full rounded-lg px-2.5 text-xs"
				/>
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="Match Highlights" label="PREVIEW">
			{#snippet actions()}
				{#if output.replaced !== undefined}
					<CopyButton text={output.replaced} label="Copy Replaced" variant="ghost" />
				{/if}
			{/snippet}
			<div
				class="code-editor min-h-[240px] flex-1 overflow-auto p-3.5 break-words whitespace-pre-wrap"
			>
				{#each highlightedSegments as seg, i (i)}
					{#if seg.matched}
						<mark
							class="rounded-xs bg-emerald-500/25 px-0.5 text-[var(--text-primary)] ring-1 ring-emerald-500/40"
						>
							{seg.text}
						</mark>
					{:else}
						<span>{seg.text}</span>
					{/if}
				{/each}
			</div>
			{#snippet footer()}
				{#if output.replaced !== undefined}
					<pre
						class="code-editor max-h-24 w-full overflow-auto text-xs whitespace-pre-wrap text-[var(--text-secondary)]">{output.replaced}</pre>
				{:else}
					<span class="text-[var(--text-muted)]">Web Worker isolated (2s ReDoS timeout)</span>
				{/if}
			{/snippet}
		</WorkbenchCard>
	</div>

	{#if output.matches.length > 0}
		<div class="mt-5">
			<WorkbenchCard title="Matches & Capture Groups" label="{output.matches.length} MATCHES">
				<div class="max-h-56 overflow-auto">
					<table class="w-full text-left text-xs">
						<thead class="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
							<tr>
								<th class="px-3.5 py-2 font-medium">#</th>
								<th class="px-3.5 py-2 font-medium">Range</th>
								<th class="px-3.5 py-2 font-medium">Match</th>
								<th class="px-3.5 py-2 font-medium">Groups</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-[var(--border-hairline)] font-mono">
							{#each output.matches.slice(0, 100) as m, idx (idx)}
								<tr>
									<td class="px-3.5 py-1.5 text-[var(--text-muted)]">{idx + 1}</td>
									<td class="px-3.5 py-1.5 text-[var(--text-muted)]">{m.index}–{m.end}</td>
									<td class="px-3.5 py-1.5 text-emerald-500">{m.match}</td>
									<td class="px-3.5 py-1.5 text-[var(--text-secondary)]">
										{#if Object.keys(m.namedGroups).length > 0}
											{JSON.stringify(m.namedGroups)}
										{:else if m.groups.length > 0}
											{JSON.stringify(m.groups)}
										{:else}
											—
										{/if}
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</WorkbenchCard>
		</div>
	{/if}
</ToolPageShell>
