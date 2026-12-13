<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { parseImageDataUri } from '#lib/tools/image-base64/engine';
	import { Download, Trash2, Upload } from '@lucide/svelte';

	const tool = getToolBySlug('image-base64')!;

	let dataInput = $state('');
	let fileInput: HTMLInputElement | undefined = $state();
	let uploadError = $state('');

	const parsed = $derived(dataInput.trim() ? parseImageDataUri(dataInput) : null);
	const data = $derived(parsed && parsed.ok ? parsed.value : null);

	function handleFile(event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		const file = target.files?.[0];
		if (!file) return;
		if (file.size > 5 * 1024 * 1024) {
			uploadError = 'Image exceeds 5 MB browser limit.';
			return;
		}
		uploadError = '';
		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === 'string') dataInput = reader.result;
		};
		reader.readAsDataURL(file);
		target.value = '';
	}

	function downloadImage() {
		if (!data) return;
		const ext = data.mime.split('/')[1]?.replace('+xml', '') || 'png';
		const a = document.createElement('a');
		a.href = data.dataUri;
		a.download = `oxidekit-image.${ext}`;
		a.click();
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-5 flex flex-wrap items-center justify-between gap-2">
		<div class="flex items-center gap-2">
			<input
				bind:this={fileInput}
				type="file"
				accept="image/*"
				onchange={handleFile}
				class="hidden"
			/>
			<button type="button" onclick={() => fileInput?.click()} class="wb-btn wb-btn-primary">
				<Upload class="h-3.5 w-3.5" /><span>Upload Image</span>
			</button>
			{#if data}
				<button type="button" onclick={downloadImage} class="wb-btn">
					<Download class="h-3.5 w-3.5" /><span>Download</span>
				</button>
			{/if}
		</div>
		<UiTooltip text="Clear">
			<button
				type="button"
				onclick={() => {
					dataInput = '';
					uploadError = '';
				}}
				aria-label="Clear"
				class="wb-icon-btn"
			>
				<Trash2 class="h-3.5 w-3.5" />
			</button>
		</UiTooltip>
	</div>

	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Base64 / Data URI" label={data ? data.mime : 'INPUT'} showIcon>
			{#snippet actions()}
				{#if data}
					<CopyButton text={data.dataUri} variant="ghost" />
				{/if}
			{/snippet}
			<textarea
				bind:value={dataInput}
				spellcheck="false"
				aria-label="Image Data URI or Base64"
				placeholder="Upload an image above or paste data:image/png;base64,..."
				class="code-editor min-h-[320px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if uploadError}
					<span class="text-rose-500">{uploadError}</span>
				{:else if parsed && !parsed.ok}
					<span class="text-rose-500">{parsed.error}</span>
				{:else if data}
					<span class="text-emerald-500">
						{data.mime} · {(data.byteSize / 1024).toFixed(2)} KB
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Max 5 MB · 100% local FileReader</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<div class="space-y-5">
			<WorkbenchCard title="Preview" label="RENDER">
				<div
					class="flex min-h-[200px] items-center justify-center p-4"
					style="background-image: linear-gradient(45deg, rgba(128,128,128,0.12) 25%, transparent 25%), linear-gradient(-45deg, rgba(128,128,128,0.12) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(128,128,128,0.12) 75%), linear-gradient(-45deg, transparent 75%, rgba(128,128,128,0.12) 75%); background-size: 16px 16px; background-position: 0 0, 0 8px, 8px -8px, -8px 0px;"
				>
					{#if data}
						<img
							src={data.dataUri}
							alt="Decoded preview"
							class="max-h-56 max-w-full object-contain"
						/>
					{:else}
						<span class="text-xs text-[var(--text-muted)]">No image loaded</span>
					{/if}
				</div>
			</WorkbenchCard>

			{#if data}
				<WorkbenchCard title="Snippets" label="CSS / HTML">
					<div class="space-y-2.5 p-3 text-xs">
						<div class="flex items-center justify-between gap-2">
							<span class="text-[var(--text-muted)]">CSS background-image</span>
							<CopyButton text={data.cssBackground} variant="ghost" />
						</div>
						<div class="flex items-center justify-between gap-2">
							<span class="text-[var(--text-muted)]">HTML &lt;img&gt; tag</span>
							<CopyButton text={data.htmlImg} variant="ghost" />
						</div>
						<div class="flex items-center justify-between gap-2">
							<span class="text-[var(--text-muted)]">Raw Base64 (no prefix)</span>
							<CopyButton text={data.rawBase64} variant="ghost" />
						</div>
					</div>
				</WorkbenchCard>
			{/if}
		</div>
	</div>
</ToolPageShell>
