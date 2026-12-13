<script lang="ts">
	import { Slider } from 'bits-ui';

	interface Props {
		value: number;
		min?: number;
		max?: number;
		step?: number;
		ariaLabel?: string;
	}

	let { value = $bindable(), min = 0, max = 100, step = 1, ariaLabel = 'Slider' }: Props = $props();
</script>

<Slider.Root
	type="single"
	bind:value
	{min}
	{max}
	{step}
	class="relative flex w-36 touch-none items-center select-none"
>
	<span class="relative h-1.5 w-full grow overflow-hidden rounded-full bg-[var(--bg-elevated)]">
		<Slider.Range class="absolute h-full bg-[var(--accent)]" />
	</span>
	<Slider.Thumb
		index={0}
		aria-label={ariaLabel}
		class="block h-4 w-4 cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-sm transition-transform hover:scale-110 focus:ring-2 focus:ring-[var(--focus-ring)] focus:outline-none"
	/>
</Slider.Root>
