<script lang="ts">
	import { onMount } from 'svelte';
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import {
		decodeIdTimestamp,
		DEFAULT_NANOID_ALPHABET,
		generateBulkIds,
		type IdKind
	} from '#lib/tools/id-generator/engine';
	import { RefreshCw } from '@lucide/svelte';

	const tool = getToolBySlug('id-generator')!;

	let kind = $state<IdKind>('ulid');
	let count = $state('10');
	let nanoLength = $state('21');
	let nanoAlphabet = $state(DEFAULT_NANOID_ALPHABET);
	let nonce = $state(0);
	let inspectInput = $state('');

	const ids = $derived.by(() => {
		void nonce;
		return generateBulkIds(kind, Number(count), {
			nanoLength: Number(nanoLength),
			nanoAlphabet
		});
	});

	function regenerate() {
		nonce += 1;
	}

	onMount(() => {
		if (kind !== 'nanoid' && ids[0] && !inspectInput) {
			inspectInput = ids[0];
		}
	});

	const joined = $derived(ids.join('\n'));
	const decoded = $derived(inspectInput.trim() ? decodeIdTimestamp(inspectInput) : null);
</script>

<ToolPageShell {tool}>
	<div class="mb-5 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<UiTabs
				bind:value={kind}
				items={[
					{ value: 'ulid', label: 'ULID' },
					{ value: 'uuidv7', label: 'UUID v7' },
					{ value: 'nanoid', label: 'NanoID' }
				]}
			/>
			<UiSelect
				bind:value={count}
				ariaLabel="Count"
				options={[
					{ value: '1', label: '1 ID' },
					{ value: '5', label: '5 IDs' },
					{ value: '10', label: '10 IDs' },
					{ value: '25', label: '25 IDs' },
					{ value: '50', label: '50 IDs' }
				]}
			/>
			{#if kind === 'nanoid'}
				<UiSelect
					bind:value={nanoLength}
					ariaLabel="NanoID length"
					options={[
						{ value: '10', label: '10 chars' },
						{ value: '16', label: '16 chars' },
						{ value: '21', label: '21 chars (default)' },
						{ value: '32', label: '32 chars' }
					]}
				/>
			{/if}
		</div>

		<div class="flex items-center gap-1.5">
			<button type="button" onclick={regenerate} class="wb-btn">
				<RefreshCw class="h-3.5 w-3.5" /><span>Regenerate</span>
			</button>
			<CopyButton text={joined} variant="primary" />
		</div>
	</div>

	{#if kind === 'nanoid'}
		<div class="mb-4">
			<label class="mb-1 block text-xs text-[var(--text-muted)]" for="nano-alpha">Alphabet</label>
			<input
				id="nano-alpha"
				bind:value={nanoAlphabet}
				type="text"
				class="wb-input code-editor h-8 w-full rounded-lg px-3 text-xs"
			/>
		</div>
	{/if}

	<div class="grid gap-5 lg:grid-cols-3">
		<div class="lg:col-span-2">
			<WorkbenchCard title="Generated {kind.toUpperCase()}" label="{ids.length} ITEMS">
				{#snippet actions()}
					<CopyButton text={joined} variant="ghost" />
				{/snippet}
				<ul class="divide-y divide-[var(--border-hairline)] font-mono text-xs">
					{#each ids as id, idx (idx)}
						<li class="flex items-center justify-between gap-2 px-4 py-2">
							<span class="truncate text-[var(--text-primary)]">{id}</span>
							<div class="flex shrink-0 items-center gap-1">
								{#if kind !== 'nanoid'}
									<button
										type="button"
										onclick={() => (inspectInput = id)}
										class="wb-btn h-6 px-2 text-[11px]"
									>
										Inspect
									</button>
								{/if}
								<CopyButton text={id} variant="ghost" />
							</div>
						</li>
					{/each}
				</ul>
			</WorkbenchCard>
		</div>

		<WorkbenchCard title="Timestamp Decoder" label="ULID / UUID V7">
			<div class="space-y-3 p-4">
				<input
					bind:value={inspectInput}
					type="text"
					aria-label="ULID or UUID v7 to decode"
					placeholder="Paste ULID or UUID v7..."
					class="wb-input code-editor h-9 w-full rounded-lg px-3 text-xs"
				/>
				{#if decoded && decoded.ok}
					<dl class="space-y-2 text-xs">
						<div class="wb-well flex items-center justify-between rounded-lg px-3 py-2">
							<dt class="text-[var(--text-muted)]">Format</dt>
							<dd class="font-mono text-[var(--text-primary)] uppercase">{decoded.value.kind}</dd>
						</div>
						<div class="wb-well flex items-center justify-between rounded-lg px-3 py-2">
							<dt class="text-[var(--text-muted)]">ISO-8601</dt>
							<dd class="font-mono text-[var(--text-primary)]">{decoded.value.iso}</dd>
						</div>
						<div class="wb-well flex items-center justify-between rounded-lg px-3 py-2">
							<dt class="text-[var(--text-muted)]">Epoch ms</dt>
							<dd class="font-mono text-[var(--text-primary)]">{decoded.value.ms}</dd>
						</div>
					</dl>
				{:else if decoded && !decoded.ok}
					<p class="text-xs text-rose-500">{decoded.error}</p>
				{:else}
					<p class="text-xs text-[var(--text-muted)]">
						ULID and UUID v7 embed a 48-bit Unix millisecond timestamp in their prefix.
					</p>
				{/if}
			</div>
		</WorkbenchCard>
	</div>
</ToolPageShell>
