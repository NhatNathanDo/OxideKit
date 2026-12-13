<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import { Collapsible } from 'bits-ui';
	import { getRelatedTools, SITE_URL, type ToolDefinition } from '#lib/registry/tools';
	import { TOOL_ICONS } from '#lib/registry/icons';
	import { ChevronDown, RotateCcw } from '@lucide/svelte';

	interface Props {
		tool: ToolDefinition;
		children: Snippet;
	}

	let { tool, children }: Props = $props();

	let notesOpen = $state(false);
	const relatedTools = $derived(getRelatedTools(tool));
	const ToolIcon = $derived(TOOL_ICONS[tool.slug]);
	const canonicalUrl = $derived(`${SITE_URL}/tools/${tool.slug}`);
</script>

<svelte:head>
	<title>{tool.seoTitle}</title>
	<meta name="description" content={tool.seoDescription} />
	<link rel="canonical" href={canonicalUrl} />
	<meta property="og:title" content={tool.seoTitle} />
	<meta property="og:description" content={tool.seoDescription} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={canonicalUrl} />
</svelte:head>

<div class="mx-auto flex min-h-full w-full max-w-[1440px] flex-col">
	<!-- Compact Single-Row Header -->
	<div class="mb-4 flex items-center gap-3">
		<div
			class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
		>
			<ToolIcon class="h-4 w-4" />
		</div>
		<div class="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
			<h1 class="text-base font-semibold tracking-tight text-[var(--text-primary)]">
				{tool.name}
			</h1>
			<p class="truncate text-xs text-[var(--text-muted)]">{tool.description}</p>
		</div>
	</div>

	<!-- Primary Workbench (fills vertical space cleanly) -->
	<div class="flex flex-1 flex-col">
		<svelte:boundary>
			{@render children()}

			{#snippet failed(error, reset)}
				<div
					class="flex items-center justify-between gap-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-500"
				>
					<span>{error instanceof Error ? error.message : 'Unexpected tool error.'}</span>
					<button type="button" onclick={reset} class="wb-btn">
						<RotateCcw class="h-3.5 w-3.5" />
						<span>Reset</span>
					</button>
				</div>
			{/snippet}
		</svelte:boundary>
	</div>

	<!-- Clean Minimal Footer (no harsh stray top border) -->
	<footer class="mt-8 flex flex-col gap-2 pb-4 text-xs text-[var(--text-muted)]">
		<div class="flex flex-wrap items-center justify-between gap-3">
			<div class="flex flex-wrap items-center gap-1.5">
				<span class="mr-1 text-[11px] font-medium text-[var(--text-secondary)]">Related:</span>
				{#each relatedTools as rel (rel.slug)}
					{@const RelIcon = TOOL_ICONS[rel.slug]}
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<a
						href={`${resolve('/')}tools/${rel.slug}`}
						class="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
					>
						<RelIcon class="h-3 w-3 text-[var(--text-muted)]" />
						<span>{rel.shortName}</span>
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{/each}
			</div>

			<Collapsible.Root bind:open={notesOpen}>
				<Collapsible.Trigger
					class="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-secondary)]"
				>
					<ChevronDown
						class="h-3 w-3 transition-transform duration-150 {notesOpen ? 'rotate-180' : ''}"
					/>
					<span>Usage notes</span>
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
								<ol
									class="mt-2 list-inside list-decimal space-y-1 pl-1 text-xs text-[var(--text-secondary)]"
								>
									{#each tool.usageSteps as step, idx (idx)}
										<li>{step}</li>
									{/each}
								</ol>
							</div>
						</div>
					{/snippet}
				</Collapsible.Content>
			</Collapsible.Root>
		</div>
	</footer>
</div>
