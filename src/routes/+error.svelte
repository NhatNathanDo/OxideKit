<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { ArrowLeft, Home, Terminal } from '@lucide/svelte';

	const quickLinks = [
		{ name: 'JSON Formatter', slug: 'json-formatter' },
		{ name: 'JWT Debugger', slug: 'jwt-decoder' },
		{ name: 'Regex Tester', slug: 'regex-tester' },
		{ name: 'Base64', slug: 'base64' }
	] as const;

	function toolHref(slug: string): string {
		return `${resolve('/')}tools/${slug}`;
	}
</script>

<svelte:head>
	<title>{page.status} — OxideKit</title>
</svelte:head>

<div class="mx-auto flex min-h-[65vh] max-w-lg flex-col justify-center py-12">
	<div class="wb-panel overflow-hidden rounded-xl">
		<div
			class="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-2.5"
		>
			<div class="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
				<Terminal class="h-3.5 w-3.5" />
				<span>HTTP {page.status}</span>
			</div>
			<span class="font-mono text-[11px] text-[var(--text-muted)]">
				{page.status === 404 ? 'NOT_FOUND' : 'RUNTIME_ERROR'}
			</span>
		</div>

		<div class="p-6">
			<h1 class="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
				{page.status === 404 ? 'Route not found' : 'Something went wrong'}
			</h1>
			<p class="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
				{page.status === 404
					? 'No tool or page exists at this path. Check the URL or jump back to the workspace.'
					: page.error?.message || 'An unexpected error occurred while rendering this page.'}
			</p>

			<div
				class="wb-well mt-4 truncate rounded-lg px-3 py-2 font-mono text-xs text-[var(--text-secondary)]"
				title={page.url.pathname}
			>
				{page.url.pathname}
			</div>

			<div class="mt-5 flex flex-wrap items-center gap-2">
				<a href={resolve('/')} class="wb-btn wb-btn-primary">
					<Home class="h-3.5 w-3.5" />
					<span>All tools</span>
				</a>
				<button type="button" onclick={() => history.back()} class="wb-btn">
					<ArrowLeft class="h-3.5 w-3.5" />
					<span>Go back</span>
				</button>
			</div>
		</div>

		<div
			class="flex flex-wrap items-center gap-1.5 border-t border-[var(--border-hairline)] px-4 py-3"
		>
			<span class="mr-1 text-[11px] text-[var(--text-muted)]">Jump to:</span>
			{#each quickLinks as item (item.slug)}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a href={toolHref(item.slug)} class="wb-btn h-6 px-2 text-[11px]">
					{item.name}
				</a>
			{/each}
		</div>
	</div>
</div>
