<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Dialog } from 'bits-ui';
	import { searchTools, TOOL_CATEGORIES, type ToolSlug } from '#lib/registry/tools';
	import { TOOL_ICONS } from '#lib/registry/icons';
	import { CornerDownLeft, Search } from '@lucide/svelte';
	import { tick } from 'svelte';

	interface Props {
		open: boolean;
	}

	let { open = $bindable(false) }: Props = $props();

	let query = $state('');
	let selectedIndex = $state(0);
	let inputEl: HTMLInputElement | undefined = $state();

	const results = $derived(searchTools(query));

	$effect(() => {
		if (open) {
			query = '';
			selectedIndex = 0;
			void tick().then(() => inputEl?.focus());
		}
	});

	$effect(() => {
		if (selectedIndex >= results.length) {
			selectedIndex = Math.max(0, results.length - 1);
		}
	});

	function selectTool(slug: ToolSlug) {
		open = false;
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		void goto(`${resolve('/')}tools/${slug}`);
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			if (results.length > 0) selectedIndex = (selectedIndex + 1) % results.length;
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			if (results.length > 0) selectedIndex = (selectedIndex - 1 + results.length) % results.length;
		} else if (event.key === 'Enter' && results[selectedIndex]) {
			event.preventDefault();
			selectTool(results[selectedIndex].slug);
		}
	}

	function categoryLabel(catId: string): string {
		return TOOL_CATEGORIES.find((c) => c.id === catId)?.shortName ?? '';
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs" />
		<Dialog.Content
			onkeydown={handleKeydown}
			class="wb-popover fixed top-[14vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-xl outline-none"
		>
			<Dialog.Title class="sr-only">Search developer tools</Dialog.Title>

			<div class="flex items-center gap-2.5 border-b border-[var(--border-hairline)] px-3.5 py-3">
				<Search class="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
				<input
					bind:this={inputEl}
					bind:value={query}
					type="text"
					placeholder="Jump to tool..."
					class="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
				/>
				<kbd
					class="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]"
				>
					ESC
				</kbd>
			</div>

			<div class="max-h-[52vh] overflow-y-auto p-1.5">
				{#if results.length === 0}
					<div class="px-3 py-8 text-center text-xs text-[var(--text-muted)]">
						No matching tools for "{query}".
					</div>
				{:else}
					<ul role="listbox" class="space-y-0.5">
						{#each results as tool, idx (tool.slug)}
							{@const isSelected = idx === selectedIndex}
							{@const ToolIcon = TOOL_ICONS[tool.slug]}
							<li>
								<button
									type="button"
									role="option"
									aria-selected={isSelected}
									onmouseenter={() => (selectedIndex = idx)}
									onclick={() => selectTool(tool.slug)}
									class="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors {isSelected
										? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
										: 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/60'}"
								>
									<div class="flex min-w-0 items-center gap-2.5">
										<span
											class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
										>
											<ToolIcon class="h-3.5 w-3.5" />
										</span>
										<div class="min-w-0">
											<div class="flex items-center gap-2">
												<span class="truncate text-sm font-medium text-[var(--text-primary)]">
													{tool.name}
												</span>
												<span class="shrink-0 text-[11px] text-[var(--text-muted)]">
													{categoryLabel(tool.category)}
												</span>
											</div>
										</div>
									</div>
									{#if isSelected}
										<CornerDownLeft class="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
									{/if}
								</button>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
