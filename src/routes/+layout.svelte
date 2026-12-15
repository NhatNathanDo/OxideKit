<script lang="ts">
	import './layout.css';
	import { onMount, type Snippet } from 'svelte';
	import { dev } from '$app/env';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { fade } from 'svelte/transition';
	import { Tooltip } from 'bits-ui';
	import { theme } from '#lib/stores/theme.svelte';
	import Header from '#lib/components/layout/Header.svelte';
	import Footer from '#lib/components/layout/Footer.svelte';
	import Sidebar from '#lib/components/layout/Sidebar.svelte';
	import CommandPalette from '#lib/components/layout/CommandPalette.svelte';

	let { children }: { children: Snippet } = $props();

	const umamiWebsiteId = import.meta.env.VITE_UMAMI_WEBSITE_ID?.trim() ?? '';
	const umamiScriptUrl =
		import.meta.env.VITE_UMAMI_SCRIPT_URL?.trim() || 'https://cloud.umami.is/script.js';
	const umamiDomains = import.meta.env.VITE_UMAMI_DOMAINS?.trim() || undefined;

	let searchOpen = $state(false);
	let sidebarOpen = $state(false);
	let desktopSidebarOpen = $state(true);
	let mainEl: HTMLElement | undefined = $state();

	function handleToggleSidebar() {
		if (typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches) {
			desktopSidebarOpen = !desktopSidebarOpen;
		} else {
			sidebarOpen = !sidebarOpen;
		}
	}

	onMount(() => {
		theme.init();
	});

	afterNavigate(() => {
		mainEl?.scrollTo({ top: 0, behavior: 'instant' });
	});

	function handleGlobalKeydown(event: KeyboardEvent) {
		if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
			event.preventDefault();
			searchOpen = !searchOpen;
		}
	}
</script>

<svelte:head>
	{#if !dev && umamiWebsiteId}
		<script
			defer
			src={umamiScriptUrl}
			data-website-id={umamiWebsiteId}
			data-domains={umamiDomains}
			data-do-not-track="true"
		></script>
	{/if}
</svelte:head>

<svelte:window onkeydown={handleGlobalKeydown} />

<Tooltip.Provider>
	<div class="flex h-screen flex-col overflow-hidden bg-[var(--bg-canvas)]">
		<Header onOpenSearch={() => (searchOpen = true)} onToggleSidebar={handleToggleSidebar} />

		<div class="flex min-h-0 flex-1 overflow-hidden">
			<Sidebar
				open={sidebarOpen}
				desktopOpen={desktopSidebarOpen}
				onClose={() => (sidebarOpen = false)}
			/>

			<main
				bind:this={mainEl}
				class="flex min-w-0 flex-1 flex-col overflow-y-auto px-4 pt-5 sm:px-6 lg:px-7"
			>
				{#key page.url.pathname}
					<div in:fade={{ duration: 110 }} class="flex-1">
						{@render children()}
					</div>
				{/key}
				<Footer />
			</main>
		</div>
	</div>

	<CommandPalette bind:open={searchOpen} />
</Tooltip.Provider>
