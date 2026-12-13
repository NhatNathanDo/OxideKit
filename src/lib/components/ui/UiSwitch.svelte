<script lang="ts">
	import { Switch } from 'bits-ui';

	interface Props {
		checked: boolean;
		label: string;
		id?: string;
	}

	let { checked = $bindable(), label, id }: Props = $props();
</script>

<label
	class="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg px-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors select-none hover:text-[var(--text-primary)]"
>
	<Switch.Root
		{id}
		bind:checked
		class="peer inline-flex h-[18px] w-8 shrink-0 cursor-pointer items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-0.5 transition-colors data-[state=checked]:border-transparent data-[state=checked]:bg-[var(--accent)]"
	>
		<Switch.Thumb
			class="pointer-events-none block h-3 w-3 rounded-full bg-[var(--text-muted)] shadow-xs transition-transform duration-150 data-[state=checked]:translate-x-3.5 data-[state=checked]:bg-[var(--accent-fg)]"
		/>
	</Switch.Root>
	<span>{label}</span>
</label>
