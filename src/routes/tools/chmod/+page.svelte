<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { bitsToChmod, octalToBits, type ChmodBits } from '#lib/tools/chmod/engine';

	const tool = getToolBySlug('chmod')!;

	let bits = $state<ChmodBits>({
		owner: { r: true, w: true, x: true },
		group: { r: true, w: false, x: true },
		public: { r: true, w: false, x: true }
	});

	const summary = $derived(bitsToChmod(bits));

	function applyOctal(val: string) {
		const res = octalToBits(val);
		if (res.ok) bits = res.value;
	}

	const PRESETS = [
		{ label: '755 (Executable)', octal: '755' },
		{ label: '644 (Standard file)', octal: '644' },
		{ label: '600 (Private key)', octal: '600' },
		{ label: '700 (Private dir)', octal: '700' },
		{ label: '777 (Full)', octal: '777' }
	];
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center gap-1.5">
		<span class="mr-1 text-xs text-[var(--text-muted)]">Presets:</span>
		{#each PRESETS as p (p.octal)}
			<button type="button" onclick={() => applyOctal(p.octal)} class="wb-btn">{p.label}</button>
		{/each}
	</div>

	<div class="grid gap-5 lg:grid-cols-3">
		<WorkbenchCard title="Owner" label="USER (u)">
			<div class="flex flex-col gap-2 p-3.5">
				<UiSwitch bind:checked={bits.owner.r} label="Read (4)" />
				<UiSwitch bind:checked={bits.owner.w} label="Write (2)" />
				<UiSwitch bind:checked={bits.owner.x} label="Execute (1)" />
			</div>
		</WorkbenchCard>

		<WorkbenchCard title="Group" label="GROUP (g)">
			<div class="flex flex-col gap-2 p-3.5">
				<UiSwitch bind:checked={bits.group.r} label="Read (4)" />
				<UiSwitch bind:checked={bits.group.w} label="Write (2)" />
				<UiSwitch bind:checked={bits.group.x} label="Execute (1)" />
			</div>
		</WorkbenchCard>

		<WorkbenchCard title="Public" label="OTHERS (o)">
			<div class="flex flex-col gap-2 p-3.5">
				<UiSwitch bind:checked={bits.public.r} label="Read (4)" />
				<UiSwitch bind:checked={bits.public.w} label="Write (2)" />
				<UiSwitch bind:checked={bits.public.x} label="Execute (1)" />
			</div>
		</WorkbenchCard>
	</div>

	<div class="mt-5 grid gap-5 sm:grid-cols-3">
		<WorkbenchCard title="Octal" label="MODE">
			{#snippet actions()}<CopyButton text={summary.octal} variant="ghost" />{/snippet}
			<div class="p-4 font-mono text-2xl font-bold text-emerald-500">{summary.octal}</div>
		</WorkbenchCard>

		<WorkbenchCard title="Symbolic" label="LINUX">
			{#snippet actions()}<CopyButton text={summary.symbolic} variant="ghost" />{/snippet}
			<div class="p-4 font-mono text-2xl font-bold">{summary.symbolic}</div>
		</WorkbenchCard>

		<WorkbenchCard title="Command" label="SHELL">
			{#snippet actions()}<CopyButton text={summary.command} variant="ghost" />{/snippet}
			<div class="p-4 font-mono text-sm text-[var(--text-secondary)]">{summary.command}</div>
		</WorkbenchCard>
	</div>
</ToolPageShell>
