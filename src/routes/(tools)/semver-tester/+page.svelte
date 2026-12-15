<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { satisfiesSemverRange, sortSemverList } from '#lib/tools/semver-tester/engine';
	import { AlertCircle, Check, X } from '@lucide/svelte';

	const tool = getToolBySlug('semver-tester')!;

	let version = $state('1.4.2');
	let range = $state('^1.2.0');
	let listInput = $state('2.1.0\n1.0.0-alpha.1\n1.4.2\n1.0.0\n1.4.2-rc.1\n2.0.0');
	let sortOrder = $state('desc');

	const rangeCheck = $derived(satisfiesSemverRange(version, range));
	const sortedResult = $derived(sortSemverList(listInput, sortOrder as 'asc' | 'desc'));
	const sortedText = $derived(sortedResult.sorted.join('\n'));
</script>

<ToolPageShell {tool}>
	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Range Evaluator" label="SEMVER" showIcon>
			<div class="space-y-4 p-4">
				<div>
					<label class="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]" for="sv-ver">
						Version
					</label>
					<input
						id="sv-ver"
						bind:value={version}
						type="text"
						placeholder="e.g. 1.4.2-beta.1"
						class="wb-input code-editor h-9 w-full rounded-lg px-3 text-xs"
					/>
				</div>

				<div>
					<label class="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]" for="sv-rng">
						Range Expression
					</label>
					<input
						id="sv-rng"
						bind:value={range}
						type="text"
						placeholder="e.g. ^1.2.0 or >=1.0.0 <2.0.0"
						class="wb-input code-editor h-9 w-full rounded-lg px-3 text-xs"
					/>
				</div>

				{#if !rangeCheck.ok}
					<div
						class="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-500"
					>
						<AlertCircle class="h-4 w-4" />
						<span>{rangeCheck.error}</span>
					</div>
				{:else if rangeCheck.value}
					<div
						class="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-500"
					>
						<Check class="h-4 w-4" />
						<span>{version} satisfies {range}</span>
					</div>
				{:else}
					<div
						class="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-medium text-rose-500"
					>
						<X class="h-4 w-4" />
						<span>{version} does NOT satisfy {range}</span>
					</div>
				{/if}
			</div>
		</WorkbenchCard>

		<WorkbenchCard title="Version Sorter" label="SORT">
			{#snippet actions()}
				<UiTabs
					bind:value={sortOrder}
					items={[
						{ value: 'desc', label: 'Newest first' },
						{ value: 'asc', label: 'Oldest first' }
					]}
				/>
				<CopyButton text={sortedText} variant="ghost" />
			{/snippet}

			<div class="grid flex-1 gap-3 p-3 sm:grid-cols-2">
				<textarea
					bind:value={listInput}
					spellcheck="false"
					aria-label="Unsorted versions"
					placeholder="One version per line..."
					class="wb-input code-editor min-h-[260px] resize-none rounded-lg p-3 text-xs"></textarea>
				<textarea
					readonly
					value={sortedText}
					spellcheck="false"
					aria-label="Sorted versions"
					class="wb-well code-editor min-h-[260px] resize-none rounded-lg p-3 text-xs outline-none"
				></textarea>
			</div>
			{#snippet footer()}
				{#if sortedResult.invalid.length > 0}
					<span class="text-rose-500">Ignored invalid: {sortedResult.invalid.join(', ')}</span>
				{:else}
					<span class="text-[var(--text-muted)]">{sortedResult.sorted.length} valid versions</span>
				{/if}
			{/snippet}
		</WorkbenchCard>
	</div>
</ToolPageShell>
