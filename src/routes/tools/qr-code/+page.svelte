<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { generateQrCode, type QrErrorCorrection, type QrOutput } from '#lib/tools/qr-code/engine';
	import { downloadTextFile } from '#lib/utils/file';
	import { AlertCircle, Download } from '@lucide/svelte';

	const tool = getToolBySlug('qr-code')!;

	let input = $state(loadDraft('qr-code', 'https://oxidekit.vercel.app'));
	let level = $state('M');
	let qr = $state<QrOutput | null>(null);
	let errorMsg = $state('');

	$effect(() => saveDraft('qr-code', input));

	$effect(() => {
		const text = input;
		const ecc = level as QrErrorCorrection;
		let cancelled = false;
		void generateQrCode(text, ecc).then((res) => {
			if (cancelled) return;
			if (res.ok) {
				qr = res.value;
				errorMsg = '';
			} else {
				qr = null;
				errorMsg = res.error;
			}
		});
		return () => {
			cancelled = true;
		};
	});

	function downloadPng() {
		if (!qr) return;
		const a = document.createElement('a');
		a.href = qr.dataUrl;
		a.download = 'oxidekit-qr.png';
		a.click();
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex items-center gap-2">
			<span class="text-xs text-[var(--text-secondary)]">Error Correction</span>
			<UiSelect
				bind:value={level}
				ariaLabel="Error correction level"
				options={[
					{ value: 'L', label: 'L (7%)' },
					{ value: 'M', label: 'M (15%)' },
					{ value: 'Q', label: 'Q (25%)' },
					{ value: 'H', label: 'H (30%)' }
				]}
			/>
		</div>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				disabled={!qr}
				onclick={() => qr && downloadTextFile(qr.svg, 'oxidekit-qr.svg', 'image/svg+xml')}
				class="wb-btn"
			>
				<Download class="h-3.5 w-3.5" /><span>SVG</span>
			</button>
			<button type="button" disabled={!qr} onclick={downloadPng} class="wb-btn wb-btn-primary">
				<Download class="h-3.5 w-3.5" /><span>PNG</span>
			</button>
		</div>
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Content" label="URL / TEXT" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="QR content"
				placeholder="Enter URL or text..."
				class="code-editor min-h-[280px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if errorMsg}
					<span class="inline-flex items-center gap-1 text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{errorMsg}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Generated 100% locally in browser</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="QR Preview" label="SCANNABLE">
			<div class="flex min-h-[280px] flex-1 items-center justify-center p-6">
				{#if qr}
					<img src={qr.dataUrl} alt="Generated QR Code" class="h-60 w-60 rounded-lg bg-white p-2" />
				{:else}
					<span class="text-xs text-[var(--text-muted)]">Enter text to render QR code</span>
				{/if}
			</div>
		</WorkbenchCard>
	</div>
</ToolPageShell>
