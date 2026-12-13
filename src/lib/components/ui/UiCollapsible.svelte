<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Collapsible } from 'bits-ui';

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
			<div {...props} class="wb-accordion" data-open={isOpen ? 'true' : 'false'} inert={!isOpen}>
				<div class="wb-accordion-inner">
					{@render children()}
				</div>
			</div>
		{/snippet}
	</Collapsible.Content>
</Collapsible.Root>
