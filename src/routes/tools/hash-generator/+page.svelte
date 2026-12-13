<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { generateAllHashes, type HashDigestItem } from '#lib/tools/hash-generator/engine';
	import { AlertCircle, FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('hash-generator')!;

	let input = $state('');
	let uppercase = $state(false);
	let hashes = $state<HashDigestItem[]>([]);
	let errorMsg = $state('');

	$effect(() => {
		const text = input;
		const upper = uppercase;
		let cancelled = false;

		if (!text) {
			hashes = [];
			errorMsg = '';
			return;
		}

		void generateAllHashes(text, upper).then((res) => {
			if (cancelled) return;
			if (res.ok) {
				hashes = res.value;
				errorMsg = '';
			} else {
				hashes = [];
				errorMsg = res.error;
			}
		});

		return () => {
			cancelled = true;
		};
	});
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<UiSwitch bind:checked={uppercase} label="Uppercase hex" />
		<div class="flex items-center gap-1.5">
			<button type="button" onclick={() => (input = 'OxideKit Web Crypto API')} class="wb-btn">
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<UiTooltip text="Clear">
				<button
					type="button"
					disabled={!input}
					aria-label="Clear"
					onclick={() => (input = '')}
					class="wb-icon-btn"
				>
					<Trash2 class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
		</div>
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Input Text" label="UTF-8" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Input text"
				placeholder="Type or paste text to hash locally..."
				class="code-editor min-h-[320px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if errorMsg}
					<span class="inline-flex items-center gap-1 text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{errorMsg}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Web Crypto API (not password KDFs)</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<div class="flex flex-col gap-3">
			{#if hashes.length === 0}
				<WorkbenchCard title="Digests" label="MD5 · SHA-1 · SHA-256 · SHA-512" class="flex-1">
					<div class="flex flex-1 items-center justify-center p-8 text-xs text-[var(--text-muted)]">
						Enter text on the left to compute all four digests.
					</div>
				</WorkbenchCard>
			{:else}
				{#each hashes as item (item.algorithm)}
					<WorkbenchCard label={item.algorithm}>
						{#snippet actions()}
							<span
								class="text-[11px] {item.securityStatus === 'broken'
									? 'text-rose-500'
									: item.securityStatus === 'deprecated'
										? 'text-amber-500'
										: 'text-emerald-500'}"
							>
								{item.securityStatus === 'broken'
									? 'Legacy / Broken'
									: item.securityStatus === 'deprecated'
										? 'Deprecated'
										: 'Modern'}
							</span>
							<CopyButton text={item.digest} variant="ghost" />
						{/snippet}
						<div class="code-editor p-3 text-xs break-all select-all">{item.digest}</div>
					</WorkbenchCard>
				{/each}
			{/if}
		</div>
	</div>
</ToolPageShell>
