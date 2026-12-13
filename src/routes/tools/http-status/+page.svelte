<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { HTTP_STATUS_CODES } from '#lib/tools/http-status/data';
	import { Search } from '@lucide/svelte';

	const tool = getToolBySlug('http-status')!;

	let query = $state('');
	let category = $state('all');

	const filtered = $derived(
		HTTP_STATUS_CODES.filter((item) => {
			if (category !== 'all' && item.category !== category) return false;
			if (!query.trim()) return true;
			const q = query.trim().toLowerCase();
			return (
				String(item.code).includes(q) ||
				item.name.toLowerCase().includes(q) ||
				item.description.toLowerCase().includes(q)
			);
		})
	);
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="relative w-full sm:w-72">
			<Search
				class="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
			/>
			<input
				bind:value={query}
				type="search"
				placeholder="Filter code or meaning (e.g. 422, rate)..."
				class="wb-input h-8 w-full rounded-lg pr-3 pl-8 text-xs"
			/>
		</div>

		<UiTabs
			bind:value={category}
			items={[
				{ value: 'all', label: 'All' },
				{ value: '1xx', label: '1xx' },
				{ value: '2xx', label: '2xx' },
				{ value: '3xx', label: '3xx' },
				{ value: '4xx', label: '4xx' },
				{ value: '5xx', label: '5xx' }
			]}
		/>
	</div>

	<div class="wb-panel divide-y divide-[var(--border-hairline)] overflow-hidden rounded-xl">
		{#each filtered as item (item.code)}
			<div
				class="flex flex-col gap-1 px-4 py-2.5 hover:bg-[var(--bg-subtle)] sm:flex-row sm:items-center sm:gap-4"
			>
				<span
					class="w-12 shrink-0 font-mono text-sm font-semibold {item.category === '2xx'
						? 'text-emerald-500'
						: item.category === '3xx'
							? 'text-sky-500'
							: item.category === '4xx'
								? 'text-amber-500'
								: item.category === '5xx'
									? 'text-rose-500'
									: 'text-[var(--text-muted)]'}"
				>
					{item.code}
				</span>
				<span class="w-48 shrink-0 text-xs font-medium text-[var(--text-primary)]">
					{item.name}
				</span>
				<span class="text-xs text-[var(--text-secondary)]">{item.description}</span>
			</div>
		{/each}
	</div>
</ToolPageShell>
