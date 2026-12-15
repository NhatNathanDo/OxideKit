<script lang="ts">
	import { browser } from '$app/env';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { untrack } from 'svelte';
	import {
		getToolBySlug,
		getToolsByCategory,
		searchTools,
		TOOL_CATEGORIES,
		TOOLS,
		type ToolCategoryId,
		type ToolSlug
	} from '#lib/registry/tools';
	import { CATEGORY_ICONS, TOOL_ICONS } from '#lib/registry/icons';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { Collapsible } from 'bits-ui';
	import {
		ChevronRight,
		ChevronsDownUp,
		ChevronsUpDown,
		History,
		LayoutGrid,
		Search,
		X
	} from '@lucide/svelte';

	interface Props {
		open: boolean;
		desktopOpen?: boolean;
		onClose: () => void;
	}

	let { open, desktopOpen = true, onClose }: Props = $props();

	const RECENT_KEY = 'oxidekit:recent-slugs';
	const CATEGORIES_WITH_TOOLS = TOOL_CATEGORIES.map((category) => ({
		category,
		tools: getToolsByCategory(category.id),
		icon: CATEGORY_ICONS[category.id]
	}));

	const currentPath = $derived(page.url.pathname);
	let filter = $state('');

	// Smart default: only open the active category (or first category on homepage)
	let openGroups = $state<Record<ToolCategoryId, boolean>>({
		'json-data': true,
		codegen: false,
		security: false,
		encoding: false,
		'text-string': false,
		'network-time': false,
		'frontend-media': false
	});

	let recentSlugs = $state<ToolSlug[]>([]);

	// Load session-only recent tool slugs once on mount
	$effect(() => {
		if (!browser) return;
		try {
			const raw = sessionStorage.getItem(RECENT_KEY);
			if (raw) {
				const parsed: unknown = JSON.parse(raw);
				if (Array.isArray(parsed)) {
					recentSlugs = parsed
						.filter(
							(s): s is ToolSlug => typeof s === 'string' && Boolean(getToolBySlug(s as ToolSlug))
						)
						.slice(0, 4);
				}
			}
		} catch {
			// ignore
		}
	});

	// Only react to route changes — untrack openGroups & recentSlugs so manual collapse/Collapse All never fights back
	$effect(() => {
		const path = currentPath;
		const match = path.match(/^\/([^/]+)$/);
		if (!match) return;
		const slug = match[1] as ToolSlug;
		const activeTool = getToolBySlug(slug);
		if (!activeTool) return;

		untrack(() => {
			if (!openGroups[activeTool.category]) {
				openGroups[activeTool.category] = true;
			}

			if (browser) {
				const next = [slug, ...recentSlugs.filter((s) => s !== slug)].slice(0, 4);
				recentSlugs = next;
				try {
					sessionStorage.setItem(RECENT_KEY, JSON.stringify(next));
				} catch {
					// ignore
				}
			}
		});
	});

	const allExpanded = $derived(TOOL_CATEGORIES.every((c) => openGroups[c.id]));

	function toggleAllGroups() {
		const target = !allExpanded;
		for (const cat of TOOL_CATEGORIES) {
			openGroups[cat.id] = target;
		}
	}

	const filteredTools = $derived(filter.trim() ? searchTools(filter) : []);
	const recentTools = $derived(
		recentSlugs.map((s) => getToolBySlug(s)).filter((t): t is NonNullable<typeof t> => Boolean(t))
	);
</script>

{#if open}
	<button
		type="button"
		aria-label="Close navigation"
		onclick={onClose}
		class="fixed inset-0 z-40 bg-black/60 lg:hidden"
	></button>
{/if}

<aside
	aria-label="Tool navigation"
	class="fixed inset-y-0 left-0 z-50 flex h-full w-64 shrink-0 flex-col border-r border-[var(--border-hairline)] bg-[var(--bg-subtle)] transition-[transform,width] duration-150 will-change-transform lg:static lg:z-0 lg:translate-x-0 lg:will-change-auto {open
		? 'translate-x-0'
		: '-translate-x-full'} {desktopOpen
		? 'lg:w-64 lg:border-r'
		: 'lg:w-0 lg:overflow-hidden lg:border-r-0'}"
>
	<div
		class="flex h-12 shrink-0 items-center justify-between border-b border-[var(--border-hairline)] px-3.5 lg:hidden"
	>
		<span class="text-xs font-semibold text-[var(--text-primary)]">Navigation</span>
		<button
			type="button"
			onclick={onClose}
			aria-label="Close menu"
			class="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
		>
			<X class="h-4 w-4" />
		</button>
	</div>

	<!-- Pinned Top: All Tools + Filter + Expand/Collapse All -->
	<div class="shrink-0 space-y-2 border-b border-[var(--border-hairline)] p-3">
		<a
			href={resolve('/')}
			onclick={onClose}
			class="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors {currentPath ===
			'/'
				? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs ring-1 ring-[var(--border-hairline)]'
				: 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-primary)]'}"
		>
			<span class="flex items-center gap-2">
				<LayoutGrid class="h-3.5 w-3.5" />
				<span>All Tools</span>
			</span>
			<span class="font-mono text-[10px] text-[var(--text-muted)]">{TOOLS.length}</span>
		</a>

		<div class="flex items-center gap-1.5">
			<div class="relative flex-1">
				<Search
					class="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
				/>
				<input
					bind:value={filter}
					type="search"
					aria-label="Filter sidebar tools"
					placeholder="Filter {TOOLS.length} tools..."
					class="wb-input h-8 w-full rounded-lg pr-2.5 pl-8 text-xs"
				/>
			</div>
			<UiTooltip text={allExpanded ? 'Collapse all' : 'Expand all'}>
				<button
					type="button"
					onclick={toggleAllGroups}
					aria-label={allExpanded ? 'Collapse all categories' : 'Expand all categories'}
					class="wb-icon-btn h-8 w-8 shrink-0"
				>
					{#if allExpanded}
						<ChevronsDownUp class="h-3.5 w-3.5" />
					{:else}
						<ChevronsUpDown class="h-3.5 w-3.5" />
					{/if}
				</button>
			</UiTooltip>
		</div>
	</div>

	<!-- Independently Scrollable Smart Category Index (isolated layout containment) -->
	<nav class="flex-1 overflow-y-auto px-3 py-3 [contain:layout_style]">
		{#if filter.trim()}
			{#if filteredTools.length === 0}
				<div class="px-2 py-8 text-center text-xs text-[var(--text-muted)]">No matching tools</div>
			{:else}
				<ul class="space-y-0.5">
					{#each filteredTools as tool (tool.slug)}
						{@const href = `${resolve('/')}${tool.slug}`}
						{@const active = currentPath === tool.route}
						{@const ToolIcon = TOOL_ICONS[tool.slug]}
						<li>
							<!-- eslint-disable svelte/no-navigation-without-resolve -->
							<a
								{href}
								onclick={onClose}
								class="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] transition-colors {active
									? 'bg-[var(--bg-surface)] font-medium text-[var(--text-primary)] shadow-xs ring-1 ring-[var(--border-hairline)]'
									: 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-primary)]'}"
							>
								<ToolIcon
									class="h-3.5 w-3.5 shrink-0 {active
										? 'text-[var(--text-primary)]'
										: 'text-[var(--text-muted)]'}"
								/>
								<span class="truncate">{tool.shortName}</span>
							</a>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
						</li>
					{/each}
				</ul>
			{/if}
		{:else}
			<!-- Session-Only Recent Tools (1-click return) -->
			{#if recentTools.length > 0}
				<div class="mb-3 border-b border-[var(--border-hairline)]/70 pb-3">
					<div
						class="mb-1.5 flex items-center gap-1.5 px-2 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase"
					>
						<History class="h-3 w-3" />
						<span>Recent</span>
					</div>
					<ul class="space-y-0.5">
						{#each recentTools as tool (tool.slug)}
							{@const href = `${resolve('/')}${tool.slug}`}
							{@const active = currentPath === tool.route}
							{@const ToolIcon = TOOL_ICONS[tool.slug]}
							<li>
								<!-- eslint-disable svelte/no-navigation-without-resolve -->
								<a
									{href}
									onclick={onClose}
									class="flex items-center gap-2 rounded-lg px-2 py-1 text-xs transition-colors {active
										? 'bg-[var(--bg-surface)] font-medium text-[var(--text-primary)] ring-1 ring-[var(--border-hairline)]'
										: 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-primary)]'}"
								>
									<ToolIcon class="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
									<span class="truncate">{tool.shortName}</span>
								</a>
								<!-- eslint-enable svelte/no-navigation-without-resolve -->
							</li>
						{/each}
					</ul>
				</div>
			{/if}

			<div class="divide-y divide-[var(--border-hairline)]/60">
				{#each CATEGORIES_WITH_TOOLS as { category, tools, icon: CatIcon }, catIdx (category.id)}
					{@const hasActiveTool = tools.some((t) => currentPath === t.route)}
					{@const isGroupOpen = openGroups[category.id]}
					<div class={catIdx === 0 ? 'pb-2.5' : 'py-2.5'}>
						<Collapsible.Root bind:open={openGroups[category.id]}>
							<Collapsible.Trigger
								class="group flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-[11px] font-semibold transition-colors hover:bg-[var(--bg-elevated)]/50 {hasActiveTool
									? 'text-[var(--text-primary)]'
									: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
							>
								<span class="flex items-center gap-2">
									<CatIcon
										class="h-3.5 w-3.5 shrink-0 {hasActiveTool
											? 'text-[var(--text-primary)]'
											: 'text-[var(--text-muted)]'}"
									/>
									<span class="tracking-wide uppercase">{category.shortName}</span>
								</span>
								<span class="flex items-center gap-1.5">
									<span class="font-mono text-[10px] font-normal text-[var(--text-muted)]">
										{tools.length}
									</span>
									<ChevronRight
										class="h-3 w-3 text-[var(--text-muted)] transition-transform duration-150 {isGroupOpen
											? 'rotate-90'
											: ''}"
									/>
								</span>
							</Collapsible.Trigger>

							<Collapsible.Content forceMount>
								{#snippet child({ props, open: isOpen })}
									<div
										{...props}
										class="wb-accordion"
										data-open={isOpen ? 'true' : 'false'}
										inert={!isOpen}
									>
										<div class="wb-accordion-inner">
											<ul
												class="mt-1.5 ml-3.5 space-y-0.5 border-l border-[var(--border-hairline)] pl-2.5"
											>
												{#each tools as tool (tool.slug)}
													{@const href = `${resolve('/')}${tool.slug}`}
													{@const active = currentPath === tool.route}
													{@const ToolIcon = TOOL_ICONS[tool.slug]}
													<li>
														<!-- eslint-disable svelte/no-navigation-without-resolve -->
														<a
															{href}
															onclick={onClose}
															class="relative flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] transition-colors {active
																? 'bg-[var(--bg-surface)] font-medium text-[var(--text-primary)] shadow-xs ring-1 ring-[var(--border-hairline)]'
																: 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-primary)]'}"
														>
															<ToolIcon
																class="h-3.5 w-3.5 shrink-0 {active
																	? 'text-[var(--text-primary)]'
																	: 'text-[var(--text-muted)]'}"
															/>
															<span class="truncate">{tool.shortName}</span>
														</a>
														<!-- eslint-enable svelte/no-navigation-without-resolve -->
													</li>
												{/each}
											</ul>
										</div>
									</div>
								{/snippet}
							</Collapsible.Content>
						</Collapsible.Root>
					</div>
				{/each}
			</div>
		{/if}
	</nav>
</aside>
