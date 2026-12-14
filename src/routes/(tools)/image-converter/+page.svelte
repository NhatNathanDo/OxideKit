<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import {
		buildOutputFilename,
		computeCompressionStats,
		computeTargetDimensions,
		OUTPUT_IMAGE_FORMATS,
		validateImageFile,
		type OutputImageMime
	} from '#lib/tools/image-converter/engine';
	import { formatBytes } from '#lib/tools/types';
	import { AlertCircle, Download, ShieldCheck, Trash2, Upload } from '@lucide/svelte';

	const tool = getToolBySlug('image-converter')!;

	let fileInput: HTMLInputElement | undefined = $state();
	let sourceFile = $state<File | null>(null);
	let sourceUrl = $state('');
	let srcWidth = $state(0);
	let srcHeight = $state(0);

	let targetMime = $state<OutputImageMime>('image/webp');
	let quality = $state(82);
	let maxWidthInput = $state('');

	let convertedUrl = $state('');
	let convertedBytes = $state(0);
	let convertedWidth = $state(0);
	let convertedHeight = $state(0);
	let errorMsg = $state('');
	let isConverting = $state(false);

	const activeFormat = $derived(
		OUTPUT_IMAGE_FORMATS.find((f) => f.mime === targetMime) ?? OUTPUT_IMAGE_FORMATS[0]
	);

	const stats = $derived(
		sourceFile && convertedBytes > 0
			? computeCompressionStats(sourceFile.size, convertedBytes)
			: null
	);

	function revokeUrl(url: string) {
		if (url) URL.revokeObjectURL(url);
	}

	function clearAll() {
		revokeUrl(sourceUrl);
		revokeUrl(convertedUrl);
		sourceFile = null;
		sourceUrl = '';
		convertedUrl = '';
		srcWidth = 0;
		srcHeight = 0;
		convertedBytes = 0;
		convertedWidth = 0;
		convertedHeight = 0;
		errorMsg = '';
	}

	function handleFileSelect(event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		const file = target.files?.[0];
		target.value = '';
		if (!file) return;

		const check = validateImageFile(file.type, file.size);
		if (!check.ok) {
			errorMsg = check.error;
			return;
		}

		revokeUrl(sourceUrl);
		revokeUrl(convertedUrl);
		errorMsg = '';
		sourceFile = file;
		sourceUrl = URL.createObjectURL(file);
		convertedUrl = '';
		convertedBytes = 0;

		const img = new window.Image();
		img.onload = () => {
			srcWidth = img.naturalWidth;
			srcHeight = img.naturalHeight;
		};
		img.onerror = () => {
			errorMsg = 'Could not decode image in browser.';
		};
		img.src = sourceUrl;
	}

	$effect(() => {
		const url = sourceUrl;
		const w = srcWidth;
		const h = srcHeight;
		const mime = targetMime;
		const q = quality;
		const maxW = Number(maxWidthInput) > 0 ? Number(maxWidthInput) : undefined;

		if (!url || w <= 0 || h <= 0) return;

		let cancelled = false;
		isConverting = true;

		const img = new window.Image();
		img.onload = () => {
			if (cancelled) return;
			const target = computeTargetDimensions(w, h, maxW);
			const canvas = document.createElement('canvas');
			canvas.width = target.width;
			canvas.height = target.height;
			const ctx = canvas.getContext('2d');
			if (!ctx) {
				errorMsg = 'Canvas 2D context unavailable.';
				isConverting = false;
				return;
			}

			if (mime === 'image/jpeg') {
				ctx.fillStyle = '#ffffff';
				ctx.fillRect(0, 0, target.width, target.height);
			}
			ctx.drawImage(img, 0, 0, target.width, target.height);

			canvas.toBlob(
				(blob) => {
					if (cancelled) return;
					isConverting = false;
					if (!blob) {
						errorMsg = 'Failed to encode image with selected format.';
						return;
					}
					revokeUrl(convertedUrl);
					convertedUrl = URL.createObjectURL(blob);
					convertedBytes = blob.size;
					convertedWidth = target.width;
					convertedHeight = target.height;
					errorMsg = '';
				},
				mime,
				activeFormat.supportsQuality ? q / 100 : undefined
			);
		};
		img.onerror = () => {
			if (!cancelled) {
				isConverting = false;
				errorMsg = 'Unable to load source image for conversion.';
			}
		};
		img.src = url;

		return () => {
			cancelled = true;
		};
	});

	function downloadConverted() {
		if (!convertedUrl || !sourceFile) return;
		const a = document.createElement('a');
		a.href = convertedUrl;
		a.download = buildOutputFilename(sourceFile.name, targetMime);
		a.click();
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<input
				bind:this={fileInput}
				type="file"
				accept="image/*"
				onchange={handleFileSelect}
				class="hidden"
			/>
			<button type="button" onclick={() => fileInput?.click()} class="wb-btn wb-btn-primary">
				<Upload class="h-3.5 w-3.5" /><span>Select Image</span>
			</button>
			{#if convertedUrl}
				<button type="button" onclick={downloadConverted} class="wb-btn">
					<Download class="h-3.5 w-3.5" />
					<span>Download .{activeFormat.ext}</span>
				</button>
			{/if}
			<span
				class="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-1 text-[11px] text-[var(--text-secondary)]"
			>
				<ShieldCheck class="h-3.5 w-3.5 text-emerald-500" />
				<span>Processed locally via Canvas — 0 uploads</span>
			</span>
		</div>

		<UiTooltip text="Clear">
			<button
				type="button"
				disabled={!sourceFile}
				aria-label="Clear"
				onclick={clearAll}
				class="wb-icon-btn"
			>
				<Trash2 class="h-3.5 w-3.5" />
			</button>
		</UiTooltip>
	</div>

	<div
		class="mb-5 grid gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:grid-cols-3"
	>
		<label class="block text-xs">
			<span class="mb-1.5 block font-medium text-[var(--text-secondary)]">Output Format</span>
			<select bind:value={targetMime} class="wb-input h-9 w-full rounded-lg px-2.5 text-xs">
				{#each OUTPUT_IMAGE_FORMATS as fmt (fmt.mime)}
					<option value={fmt.mime}>{fmt.label}</option>
				{/each}
			</select>
		</label>

		<label class="block text-xs">
			<div class="mb-1.5 flex justify-between font-medium text-[var(--text-secondary)]">
				<span>Quality</span>
				<span class="font-mono text-[var(--text-primary)]">
					{activeFormat.supportsQuality ? `${quality}%` : 'Lossless'}
				</span>
			</div>
			<input
				bind:value={quality}
				type="range"
				min="10"
				max="100"
				step="2"
				disabled={!activeFormat.supportsQuality}
				class="mt-1.5 w-full accent-[var(--accent)] disabled:opacity-40"
			/>
		</label>

		<label class="block text-xs">
			<span class="mb-1.5 block font-medium text-[var(--text-secondary)]">
				Max Width (px, optional)
			</span>
			<input
				bind:value={maxWidthInput}
				type="number"
				min="16"
				max="8000"
				placeholder="Keep original width"
				class="wb-input code-editor h-9 w-full rounded-lg px-2.5 text-xs"
			/>
		</label>
	</div>

	{#if errorMsg}
		<p class="mb-4 flex items-center gap-1.5 text-xs text-rose-500">
			<AlertCircle class="h-4 w-4" />{errorMsg}
		</p>
	{/if}

	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard
			title="Original Image"
			label={sourceFile ? formatBytes(sourceFile.size) : 'INPUT'}
			showIcon
		>
			<div class="flex min-h-[300px] flex-1 items-center justify-center p-4">
				{#if sourceUrl}
					<img
						src={sourceUrl}
						alt="Original upload preview"
						class="max-h-[340px] max-w-full rounded-lg border border-[var(--border-hairline)] object-contain"
					/>
				{:else}
					<button
						type="button"
						onclick={() => fileInput?.click()}
						class="flex flex-col items-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] px-8 py-10 text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
					>
						<Upload class="h-6 w-6" />
						<span>Click to select PNG, JPEG, WebP, or SVG</span>
					</button>
				{/if}
			</div>
			{#snippet footer()}
				{#if sourceFile}
					<span class="font-mono text-[var(--text-muted)]">
						{sourceFile.name} · {srcWidth}×{srcHeight}px · {formatBytes(sourceFile.size)}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Max 25 MB local browser limit</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard
			title="Converted Output"
			label={isConverting
				? 'ENCODING…'
				: convertedBytes > 0
					? formatBytes(convertedBytes)
					: 'OUTPUT'}
		>
			<div class="flex min-h-[300px] flex-1 items-center justify-center p-4">
				{#if convertedUrl}
					<img
						src={convertedUrl}
						alt="Converted preview"
						class="max-h-[340px] max-w-full rounded-lg border border-[var(--border-hairline)] object-contain"
					/>
				{:else}
					<p class="text-xs text-[var(--text-muted)]">Converted image preview appears here.</p>
				{/if}
			</div>
			{#snippet footer()}
				{#if stats}
					<span
						class={stats.savedBytes >= 0
							? 'font-mono text-emerald-500'
							: 'font-mono text-amber-500'}
					>
						{convertedWidth}×{convertedHeight}px · {stats.summary}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Select an image to compress or convert</span>
				{/if}
			{/snippet}
		</WorkbenchCard>
	</div>
</ToolPageShell>
