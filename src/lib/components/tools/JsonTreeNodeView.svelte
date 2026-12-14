<script lang="ts">
	import type { JsonTreeNode } from '#lib/tools/json-tree/engine';
	import Self from './JsonTreeNodeView.svelte';
	import { ChevronRight } from '@lucide/svelte';

	interface Props {
		node: JsonTreeNode;
		depth?: number;
		onSelectPath: (path: string) => void;
		expandControl?: { open: boolean; seq: number } | null;
	}

	let { node, depth = 0, onSelectPath, expandControl = null }: Props = $props();

	let expanded = $state(depth < 2);
	const isContainer = $derived(node.type === 'object' || node.type === 'array');

	$effect(() => {
		if (expandControl) {
			expanded = expandControl.open;
		}
	});
</script>

<div class="font-mono text-xs leading-6">
	<div class="group flex items-center gap-1.5 rounded px-1.5 hover:bg-[var(--bg-elevated)]/60">
		{#if isContainer}
			<button
				type="button"
				onclick={() => (expanded = !expanded)}
				aria-label="Toggle node"
				class="inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center text-[var(--text-muted)]"
			>
				<ChevronRight class="h-3 w-3 transition-transform {expanded ? 'rotate-90' : ''}" />
			</button>
		{:else}
			<span class="inline-block w-4 shrink-0"></span>
		{/if}

		<button
			type="button"
			onclick={() => onSelectPath(node.path)}
			title="Click to copy path: {node.path}"
			class="cursor-pointer text-left text-[var(--text-primary)] hover:underline"
		>
			{node.key}
		</button>
		<span class="text-[var(--text-muted)]">:</span>

		{#if node.type === 'object'}
			<span class="text-[var(--text-muted)]">&#123;{node.childCount}&#125;</span>
		{:else if node.type === 'array'}
			<span class="text-[var(--text-muted)]">[{node.childCount}]</span>
		{:else if node.type === 'string'}
			<span class="truncate text-emerald-500">"{node.value}"</span>
		{:else if node.type === 'number'}
			<span class="text-sky-400">{node.value}</span>
		{:else if node.type === 'boolean'}
			<span class="text-amber-400">{String(node.value)}</span>
		{:else}
			<span class="text-neutral-500">null</span>
		{/if}

		<span class="ml-auto hidden text-[10px] text-[var(--text-muted)] group-hover:inline">
			{node.path}
		</span>
	</div>

	{#if isContainer && expanded && node.children}
		<div class="ml-3.5 border-l border-[var(--border-hairline)] pl-2">
			{#each node.children as child (child.path)}
				<Self node={child} depth={depth + 1} {onSelectPath} {expandControl} />
			{/each}
		</div>
	{/if}
</div>
