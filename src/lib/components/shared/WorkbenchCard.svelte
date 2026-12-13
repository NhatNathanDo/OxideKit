<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Terminal } from '@lucide/svelte';

	interface Props {
		title?: string;
		label?: string;
		showIcon?: boolean;
		actions?: Snippet;
		footer?: Snippet;
		children: Snippet;
		wellClass?: string;
		class?: string;
	}

	let {
		title,
		label,
		showIcon = false,
		actions,
		footer,
		children,
		wellClass = '',
		class: className = ''
	}: Props = $props();
</script>

<div class="flex flex-col gap-2 {className}">
	{#if title}
		<div class="text-xs font-semibold text-[var(--text-primary)]">{title}</div>
	{/if}

	<div class="wb-panel flex flex-1 flex-col rounded-xl p-2.5">
		{#if label || actions}
			<div class="mb-2 flex min-h-6 items-center justify-between gap-2 px-1.5">
				<span
					class="flex items-center gap-1.5 font-mono text-[11px] font-medium text-[var(--text-secondary)]"
				>
					{#if showIcon}
						<Terminal class="h-3.5 w-3.5 text-[var(--text-muted)]" />
					{/if}
					{#if label}
						<span>{label}</span>
					{/if}
				</span>
				{#if actions}
					<div class="flex items-center gap-1.5">
						{@render actions()}
					</div>
				{/if}
			</div>
		{/if}

		<div class="wb-well flex flex-1 flex-col overflow-hidden rounded-lg {wellClass}">
			{@render children()}
		</div>

		{#if footer}
			<div class="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1.5 text-xs">
				{@render footer()}
			</div>
		{/if}
	</div>
</div>
