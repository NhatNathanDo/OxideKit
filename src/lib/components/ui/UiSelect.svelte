<script lang="ts">
	import { Select } from 'bits-ui';
	import { Check, ChevronsUpDown } from '@lucide/svelte';

	export interface SelectOption {
		value: string;
		label: string;
	}

	interface Props {
		value: string;
		options: SelectOption[];
		ariaLabel?: string;
		minWidth?: string;
	}

	let {
		value = $bindable(),
		options,
		ariaLabel = 'Select option',
		minWidth = 'min-w-[116px]'
	}: Props = $props();

	const selectedLabel = $derived(
		options.find((o) => o.value === value)?.label ?? options[0]?.label ?? ''
	);
</script>

<Select.Root type="single" bind:value items={options}>
	<Select.Trigger
		aria-label={ariaLabel}
		class="wb-input inline-flex h-8 cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 text-xs font-medium text-[var(--text-primary)] {minWidth}"
	>
		<span class="truncate">{selectedLabel}</span>
		<ChevronsUpDown class="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
	</Select.Trigger>

	<Select.Portal>
		<Select.Content
			sideOffset={5}
			class="wb-popover z-50 min-w-[var(--bits-select-anchor-width)] overflow-hidden rounded-lg p-1"
		>
			<Select.Viewport>
				{#each options as opt (opt.value)}
					<Select.Item
						value={opt.value}
						label={opt.label}
						class="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-xs text-[var(--text-secondary)] transition-colors outline-none data-[highlighted]:bg-[var(--bg-elevated)] data-[highlighted]:text-[var(--text-primary)] data-[selected]:font-medium data-[selected]:text-[var(--text-primary)]"
					>
						{#snippet children({ selected })}
							<span>{opt.label}</span>
							{#if selected}
								<Check class="h-3.5 w-3.5 shrink-0 text-[var(--text-primary)]" />
							{/if}
						{/snippet}
					</Select.Item>
				{/each}
			</Select.Viewport>
		</Select.Content>
	</Select.Portal>
</Select.Root>
