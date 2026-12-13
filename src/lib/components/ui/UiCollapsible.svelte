<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Collapsible } from 'bits-ui';
	import { slide } from 'svelte/transition';

	interface Props {
		open: boolean;
		trigger: Snippet;
		children: Snippet;
	}

	let { open = $bindable(true), trigger, children }: Props = $props();
</script>

<Collapsible.Root bind:open>
	<Collapsible.Trigger class="w-full">
		{@render trigger()}
	</Collapsible.Trigger>
	<Collapsible.Content forceMount>
		{#snippet child({ props, open: isOpen })}
			{#if isOpen}
				<div {...props} transition:slide={{ duration: 150 }}>
					{@render children()}
				</div>
			{/if}
		{/snippet}
	</Collapsible.Content>
</Collapsible.Root>
