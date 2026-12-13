<script lang="ts">
	import { resolve } from '$app/paths';
	import {
		getToolsByCategory,
		searchTools,
		SITE_URL,
		TOOL_CATEGORIES,
		TOOLS
	} from '#lib/registry/tools';
	import { CATEGORY_ICONS, TOOL_ICONS } from '#lib/registry/icons';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import { ArrowUpRight, Search } from '@lucide/svelte';

	let query = $state('');
	let activeCategory = $state('all');

	const categoryTabs = [
		{ value: 'all', label: 'All' },
		...TOOL_CATEGORIES.map((c) => ({ value: c.id, label: c.shortName }))
	];

	const visibleCategories = $derived(
		activeCategory === 'all'
			? TOOL_CATEGORIES
			: TOOL_CATEGORIES.filter((c) => c.id === activeCategory)
	);

	const filtered = $derived(searchTools(query));

	const ogImage = `${SITE_URL}/og-image.svg`;
	const pageDescription = `Fast, minimal, 100% client-side developer workbench with ${TOOLS.length} essential tools: JSON, TOML, YAML, CSV, JWT, X.509, AES-GCM, Regex, Docker Compose, SQL, CIDR, ULID, and more. Zero login, zero uploads.`;

	const jsonLd = JSON.stringify({
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'WebSite',
				name: 'OxideKit',
				url: `${SITE_URL}/`,
				description: pageDescription
			},
			{
				'@type': 'SoftwareApplication',
				name: 'OxideKit',
				applicationCategory: 'DeveloperApplication',
				operatingSystem: 'Any',
				browserRequirements: 'Requires JavaScript',
				isAccessibleForFree: true,
				offers: {
					'@type': 'Offer',
					price: '0',
					priceCurrency: 'USD'
				},
				url: `${SITE_URL}/`,
				description: pageDescription
			},
			{
				'@type': 'ItemList',
				name: 'OxideKit Developer Utilities',
				numberOfItems: TOOLS.length,
				itemListElement: TOOLS.map((t, index) => ({
					'@type': 'ListItem',
					position: index + 1,
					name: t.name,
					url: `${SITE_URL}/tools/${t.slug}`
				}))
			}
		]
	}).replace(/</g, '\\u003c');
</script>

<svelte:head>
	<title>OxideKit — {TOOLS.length} Local Developer Utilities (100% Client-Side)</title>
	<meta name="description" content={pageDescription} />
	<meta
		name="keywords"
		content="developer tools, online json formatter, jwt decoder, regex tester, toml converter, docker compose generator, x509 decoder, ulid generator, aes-gcm encrypt, client-side dev tools, oxidekit"
	/>
	<link rel="canonical" href={`${SITE_URL}/`} />
	<meta property="og:site_name" content="OxideKit" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content="OxideKit — {TOOLS.length} Local Developer Utilities" />
	<meta property="og:description" content={pageDescription} />
	<meta property="og:url" content={`${SITE_URL}/`} />
	<meta property="og:image" content={ogImage} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="OxideKit — {TOOLS.length} Local Developer Utilities" />
	<meta name="twitter:description" content={pageDescription} />
	<meta name="twitter:image" content={ogImage} />
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<div class="mx-auto flex w-full max-w-[1440px] flex-col gap-6 pb-10">
	<!-- Clean Overview Header -->
	<div class="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-5">
		<div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
			<div>
				<h1 class="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
					Developer Workbench
				</h1>
				<p class="mt-1 text-xs text-[var(--text-secondary)]">
					{TOOLS.length} utilities executed strictly in your browser. Zero accounts, zero server uploads.
				</p>
			</div>

			<div class="relative w-full sm:w-72">
				<Search
					class="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
				/>
				<input
					bind:value={query}
					type="search"
					placeholder="Search {TOOLS.length} tools..."
					class="wb-input h-9 w-full rounded-lg pr-3 pl-8 text-xs"
				/>
			</div>
		</div>

		{#if !query.trim()}
			<div class="overflow-x-auto pb-0.5">
				<UiTabs bind:value={activeCategory} items={categoryTabs} />
			</div>
		{/if}
	</div>

	{#if query.trim()}
		<section aria-label="Search results">
			<div class="mb-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
				<span>{filtered.length} matching tool{filtered.length === 1 ? '' : 's'}</span>
				<button
					type="button"
					onclick={() => (query = '')}
					class="cursor-pointer text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
				>
					Clear
				</button>
			</div>

			{#if filtered.length === 0}
				<div
					class="rounded-xl border border-dashed border-[var(--border-hairline)] py-12 text-center text-xs text-[var(--text-muted)]"
				>
					No tools matched "{query}".
				</div>
			{:else}
				<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{#each filtered as tool (tool.slug)}
						{@const ToolIcon = TOOL_ICONS[tool.slug]}
						<!-- eslint-disable svelte/no-navigation-without-resolve -->
						<a
							href={`${resolve('/')}tools/${tool.slug}`}
							class="group wb-panel flex items-start gap-3 rounded-xl p-3.5 transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
						>
							<span
								class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-colors group-hover:text-[var(--text-primary)]"
							>
								<ToolIcon class="h-4 w-4" />
							</span>
							<div class="min-w-0 flex-1">
								<div class="flex items-center justify-between gap-2">
									<span class="truncate text-sm font-medium text-[var(--text-primary)]">
										{tool.name}
									</span>
									<ArrowUpRight
										class="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100"
									/>
								</div>
								<p class="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
									{tool.description}
								</p>
							</div>
						</a>
						<!-- eslint-enable svelte/no-navigation-without-resolve -->
					{/each}
				</div>
			{/if}
		</section>
	{:else}
		<div class="space-y-8">
			{#each visibleCategories as category (category.id)}
				{@const tools = getToolsByCategory(category.id)}
				{@const CatIcon = CATEGORY_ICONS[category.id]}
				<section aria-label={category.name}>
					<div class="mb-3 flex items-center justify-between">
						<div class="flex items-center gap-2">
							<CatIcon class="h-3.5 w-3.5 text-[var(--text-muted)]" />
							<h2
								class="text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase"
							>
								{category.name}
							</h2>
						</div>
						<span class="font-mono text-[11px] text-[var(--text-muted)]">{tools.length}</span>
					</div>

					<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
						{#each tools as tool (tool.slug)}
							{@const ToolIcon = TOOL_ICONS[tool.slug]}
							<!-- eslint-disable svelte/no-navigation-without-resolve -->
							<a
								href={`${resolve('/')}tools/${tool.slug}`}
								class="group wb-panel flex items-start gap-3 rounded-xl p-3.5 transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
							>
								<span
									class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-colors group-hover:text-[var(--text-primary)]"
								>
									<ToolIcon class="h-4 w-4" />
								</span>
								<div class="min-w-0 flex-1">
									<div class="flex items-center justify-between gap-2">
										<span class="truncate text-sm font-medium text-[var(--text-primary)]">
											{tool.name}
										</span>
										<ArrowUpRight
											class="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100"
										/>
									</div>
									<p class="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
										{tool.description}
									</p>
								</div>
							</a>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
						{/each}
					</div>
				</section>
			{/each}
		</div>
	{/if}
</div>
