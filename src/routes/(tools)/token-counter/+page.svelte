<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { analyzePrompt, formatUsd } from '#lib/tools/token-counter/engine';
	import { formatBytes } from '#lib/tools/types';
	import { AlertCircle, FileCode2, ShieldCheck, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('token-counter')!;

	let input = $state('');
	let expectedOutputTokens = $state(500);

	const result = $derived(analyzePrompt(input, expectedOutputTokens));
	const data = $derived(result.ok ? result.value : null);

	const SAMPLE_PROMPT = `You are a senior TypeScript & SvelteKit architect.
Review the following API response schema and suggest:
1. Strict Zod validation rules for untrusted fields
2. Edge-case error handling for rate limits (429) and timeouts
3. Zero-dependency client-side caching strategies

Payload:
{"id":"usr_01J9X","plan":"pro","limits":{"rpm":120,"tokensPerDay":500000}}`;
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-3">
			<label class="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
				<span>Expected output tokens</span>
				<input
					bind:value={expectedOutputTokens}
					type="number"
					min="0"
					max="200000"
					step="100"
					class="wb-input code-editor h-8 w-28 rounded-lg px-2.5 text-xs"
				/>
			</label>
			<span
				class="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-1 text-[11px] text-[var(--text-secondary)]"
			>
				<ShieldCheck class="h-3.5 w-3.5 text-emerald-500" />
				<span>100% local BPE estimate — prompt never leaves browser</span>
			</span>
		</div>

		<div class="flex items-center gap-1.5">
			<button type="button" onclick={() => (input = SAMPLE_PROMPT)} class="wb-btn">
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

	{#if data}
		<div class="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
			<div class="wb-card px-3.5 py-2.5">
				<div class="text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
					Est. Tokens (o200k)
				</div>
				<div class="mt-0.5 font-mono text-xl font-semibold text-[var(--text-primary)]">
					{data.baseTokens.toLocaleString()}
				</div>
			</div>
			<div class="wb-card px-3.5 py-2.5">
				<div class="text-[11px] tracking-wider text-[var(--text-muted)] uppercase">Characters</div>
				<div class="mt-0.5 font-mono text-xl font-semibold text-[var(--text-primary)]">
					{data.characters.toLocaleString()}
				</div>
			</div>
			<div class="wb-card px-3.5 py-2.5">
				<div class="text-[11px] tracking-wider text-[var(--text-muted)] uppercase">Words</div>
				<div class="mt-0.5 font-mono text-xl font-semibold text-[var(--text-primary)]">
					{data.words.toLocaleString()}
				</div>
			</div>
			<div class="wb-card px-3.5 py-2.5">
				<div class="text-[11px] tracking-wider text-[var(--text-muted)] uppercase">UTF-8 Size</div>
				<div class="mt-0.5 font-mono text-xl font-semibold text-[var(--text-primary)]">
					{formatBytes(data.bytes)}
				</div>
			</div>
		</div>
	{/if}

	<div class="grid flex-1 gap-5 lg:grid-cols-12">
		<div class="flex flex-col lg:col-span-6">
			<WorkbenchCard title="Prompt / Text Input" label="PROMPT" showIcon>
				<textarea
					bind:value={input}
					spellcheck="false"
					aria-label="Prompt input"
					placeholder="Paste system prompt, code, or JSON payload..."
					class="code-editor min-h-[380px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
				></textarea>
				{#snippet footer()}
					{#if !result.ok}
						<span class="inline-flex items-center gap-1 font-mono text-rose-500">
							<AlertCircle class="h-3.5 w-3.5" />{result.error}
						</span>
					{:else if data}
						<span class="text-[var(--text-muted)]">
							{data.lines}
							{data.lines === 1 ? 'line' : 'lines'} · ~{data.baseTokens > 0
								? (data.characters / data.baseTokens).toFixed(1)
								: '0'} chars/token
						</span>
					{/if}
				{/snippet}
			</WorkbenchCard>
		</div>

		<div class="flex flex-col lg:col-span-6">
			<WorkbenchCard title="Model Context & Cost Matrix" label="USD ESTIMATE">
				<div class="overflow-x-auto">
					<table class="w-full text-left text-xs">
						<thead>
							<tr
								class="border-b border-[var(--border-hairline)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase"
							>
								<th class="px-3.5 py-2.5 font-medium">Model</th>
								<th class="px-3 py-2.5 text-right font-medium">In Tokens</th>
								<th class="px-3 py-2.5 text-right font-medium">Context</th>
								<th class="px-3.5 py-2.5 text-right font-medium">Est. Cost</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-[var(--border-hairline)]">
							{#if data}
								{#each data.models as row (row.model.id)}
									<tr class="hover:bg-[var(--bg-subtle)]/60">
										<td class="px-3.5 py-2.5">
											<div class="font-medium text-[var(--text-primary)]">{row.model.name}</div>
											<div class="text-[10px] text-[var(--text-muted)]">
												{row.model.provider} · {(row.model.contextWindow / 1000).toLocaleString()}K
												ctx
											</div>
										</td>
										<td class="px-3 py-2.5 text-right font-mono text-[var(--text-primary)]">
											{row.inputTokens.toLocaleString()}
										</td>
										<td class="px-3 py-2.5 text-right font-mono">
											<span
												class={row.exceedsContext
													? 'font-semibold text-rose-500'
													: 'text-[var(--text-secondary)]'}
											>
												{row.contextUsagePercent}%
											</span>
										</td>
										<td class="px-3.5 py-2.5 text-right font-mono text-[var(--text-primary)]">
											{formatUsd(row.totalCostUsd)}
										</td>
									</tr>
								{/each}
							{/if}
						</tbody>
					</table>
				</div>
				{#snippet footer()}
					<span class="text-[var(--text-muted)]">
						Pricing reflects standard public API rates per 1M input/output tokens.
					</span>
				{/snippet}
			</WorkbenchCard>
		</div>
	</div>
</ToolPageShell>
