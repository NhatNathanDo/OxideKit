<script lang="ts">
	import { resolve } from '$app/paths';
	import { theme } from '#lib/stores/theme.svelte';
	import { TOOLS } from '#lib/registry/tools';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { Menu, Moon, Search, Sun } from '@lucide/svelte';

	interface Props {
		onOpenSearch: () => void;
		onToggleSidebar: () => void;
	}

	let { onOpenSearch, onToggleSidebar }: Props = $props();
</script>

<header
	class="sticky top-0 z-30 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 px-4 backdrop-blur-md"
>
	<div class="flex items-center gap-2.5">
		<UiTooltip text="Toggle sidebar">
			<button
				type="button"
				onclick={onToggleSidebar}
				aria-label="Toggle navigation"
				class="wb-icon-btn border-transparent bg-transparent shadow-none"
			>
				<Menu class="h-4 w-4" />
			</button>
		</UiTooltip>

		<a
			href={resolve('/')}
			class="flex items-center gap-2 text-sm font-semibold tracking-tight text-[var(--text-primary)]"
		>
			<span
				class="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--accent)] font-mono text-[11px] font-bold text-[var(--accent-fg)] shadow-xs"
			>
				&gt;_
			</span>
			<span>OxideKit</span>
		</a>
	</div>

	<button
		type="button"
		onclick={onOpenSearch}
		aria-label="Search tools (Ctrl+K)"
		class="wb-input flex h-8 w-full max-w-sm cursor-pointer items-center justify-between gap-2 rounded-lg bg-[var(--bg-subtle)] px-2.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
	>
		<span class="flex items-center gap-2 truncate">
			<Search class="h-3.5 w-3.5 shrink-0" />
			<span class="truncate">Search {TOOLS.length} tools...</span>
		</span>
		<kbd
			class="hidden shrink-0 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)] sm:inline-block"
		>
			⌘K
		</kbd>
	</button>

	<div class="flex items-center gap-1">
		<UiTooltip text={theme.dark ? 'Light mode' : 'Dark mode'}>
			<button
				type="button"
				onclick={() => theme.toggle()}
				aria-label={theme.dark ? 'Switch to light theme' : 'Switch to dark theme'}
				class="wb-icon-btn border-transparent bg-transparent shadow-none"
			>
				{#if theme.dark}
					<Sun class="h-4 w-4" />
				{:else}
					<Moon class="h-4 w-4" />
				{/if}
			</button>
		</UiTooltip>
	</div>
</header>
