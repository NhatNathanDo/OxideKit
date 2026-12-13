<script lang="ts">
	import { Check, Copy } from '@lucide/svelte';

	interface Props {
		text: string;
		label?: string;
		disabled?: boolean;
		variant?: 'primary' | 'secondary' | 'ghost';
	}

	let { text, label = 'Copy', disabled = false, variant = 'secondary' }: Props = $props();

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function handleCopy() {
		if (!text || disabled) return;
		try {
			await navigator.clipboard.writeText(text);
			copied = true;
			clearTimeout(timer);
			timer = setTimeout(() => {
				copied = false;
			}, 1800);
		} catch {
			// ignore clipboard denial
		}
	}
</script>

<button
	type="button"
	onclick={handleCopy}
	disabled={disabled || !text}
	aria-label={copied ? 'Copied to clipboard' : label}
	class={variant === 'primary'
		? 'wb-btn wb-btn-primary'
		: variant === 'ghost'
			? 'inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40'
			: 'wb-btn'}
>
	{#if copied}
		<Check class="h-3.5 w-3.5 text-emerald-500" />
		<span>Copied</span>
	{:else}
		<Copy class="h-3.5 w-3.5" />
		<span>{label}</span>
	{/if}
</button>
