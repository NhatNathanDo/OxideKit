<script lang="ts">
	import { Tabs } from 'bits-ui';

	export interface TabItem {
		value: string;
		label: string;
	}

	interface Props {
		value: string;
		items: TabItem[];
	}

	let { value = $bindable(), items }: Props = $props();
</script>

<Tabs.Root bind:value>
	<Tabs.List
		class="inline-flex h-8 items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5"
	>
		{#each items as item (item.value)}
			<Tabs.Trigger
				value={item.value}
				class="inline-flex h-full cursor-pointer items-center rounded-md px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-all outline-none hover:text-[var(--text-primary)] data-[state=active]:bg-[var(--bg-surface)] data-[state=active]:text-[var(--text-primary)] data-[state=active]:shadow-xs"
			>
				{item.label}
			</Tabs.Trigger>
		{/each}
	</Tabs.List>
</Tabs.Root>
