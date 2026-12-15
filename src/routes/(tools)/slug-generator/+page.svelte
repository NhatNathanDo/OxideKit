<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { generateSlug } from '#lib/tools/slug-generator/engine';

	const tool = getToolBySlug('slug-generator')!;

	let input = $state('Hướng dẫn tối ưu SvelteKit 5 trên Vercel (2026)!\nBáo cáo Tài chính Q4.pdf');
	let separator = $state('-');
	let lowercase = $state(true);
	let preserveExtension = $state(false);
	let maxLength = $state(0);

	const output = $derived(
		input
			.split(/\r?\n/)
			.map((line) =>
				generateSlug(line, {
					separator: separator as '-' | '_',
					lowercase,
					preserveExtension,
					maxLength
				})
			)
			.join('\n')
	);
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-3">
			<UiTabs
				bind:value={separator}
				items={[
					{ value: '-', label: 'Hyphen (-)' },
					{ value: '_', label: 'Underscore (_)' }
				]}
			/>
			<UiSwitch bind:checked={lowercase} label="Lowercase" />
			<UiSwitch bind:checked={preserveExtension} label="Preserve extension" />
			<label class="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
				<span>Max length</span>
				<input
					type="number"
					min="0"
					max="200"
					bind:value={maxLength}
					class="wb-input h-8 w-16 rounded-lg px-2 font-mono text-xs"
				/>
			</label>
		</div>
		<CopyButton text={output} variant="primary" />
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Input Titles / Filenames" label="INPUT" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Input text"
				placeholder="Enter one title or filename per line..."
				class="code-editor min-h-[340px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none"
			></textarea>
		</WorkbenchCard>

		<WorkbenchCard title="Generated Slugs" label="OUTPUT">
			{#snippet actions()}
				<CopyButton text={output} variant="ghost" />
			{/snippet}
			<textarea
				readonly
				value={output}
				spellcheck="false"
				aria-label="Generated slugs"
				class="code-editor min-h-[340px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
