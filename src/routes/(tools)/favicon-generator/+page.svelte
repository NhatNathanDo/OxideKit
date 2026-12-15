<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import {
		buildFaviconHtmlTags,
		buildTextFaviconSvg,
		buildWebManifest,
		FAVICON_SIZES
	} from '#lib/tools/favicon-generator/engine';
	import { downloadTextFile } from '#lib/utils/file';
	import { Download, Upload } from '@lucide/svelte';

	const tool = getToolBySlug('favicon-generator')!;

	let text = $state('OK');
	let bgColor = $state('#09090b');
	let textColor = $state('#fafafa');
	let radius = $state(22);
	let appName = $state('OxideKit');
	let shortName = $state('OxideKit');
	let uploadedDataUrl = $state('');
	let fileInput: HTMLInputElement | undefined = $state();

	const svgMarkup = $derived(buildTextFaviconSvg(text, bgColor, textColor, radius));
	const svgDataUrl = $derived(`data:image/svg+xml;utf8,${encodeURIComponent(svgMarkup)}`);
	const previewSrc = $derived(uploadedDataUrl || svgDataUrl);
	const htmlTags = $derived(buildFaviconHtmlTags(bgColor));
	const manifestJson = $derived(
		buildWebManifest({
			appName,
			shortName,
			themeColor: bgColor,
			backgroundColor: '#ffffff'
		})
	);

	function handleUpload(event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		const file = target.files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === 'string') uploadedDataUrl = reader.result;
		};
		reader.readAsDataURL(file);
		target.value = '';
	}

	function downloadPng(size: number) {
		const img = new Image();
		img.onload = () => {
			const canvas = document.createElement('canvas');
			canvas.width = size;
			canvas.height = size;
			const ctx = canvas.getContext('2d');
			if (!ctx) return;
			ctx.drawImage(img, 0, 0, size, size);
			const url = canvas.toDataURL('image/png');
			const a = document.createElement('a');
			a.href = url;
			a.download =
				size === 180
					? 'apple-touch-icon.png'
					: size >= 192
						? `android-chrome-${size}x${size}.png`
						: `favicon-${size}x${size}.png`;
			a.click();
		};
		img.src = previewSrc;
	}
</script>

<ToolPageShell {tool}>
	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Icon Designer / Upload" label="SOURCE" showIcon>
			<div class="space-y-4 p-4">
				<div class="flex flex-wrap items-center gap-2">
					<input
						bind:this={fileInput}
						type="file"
						accept="image/*"
						onchange={handleUpload}
						class="hidden"
					/>
					<button type="button" onclick={() => fileInput?.click()} class="wb-btn">
						<Upload class="h-3.5 w-3.5" /><span>Upload Image</span>
					</button>
					{#if uploadedDataUrl}
						<button type="button" onclick={() => (uploadedDataUrl = '')} class="wb-btn">
							Use Monogram
						</button>
					{/if}
				</div>

				<div class="grid grid-cols-2 gap-3 text-xs">
					<label class="space-y-1">
						<span class="text-[var(--text-muted)]">Monogram / Emoji</span>
						<input
							bind:value={text}
							maxlength="3"
							type="text"
							class="wb-input code-editor h-8 w-full rounded-lg px-2.5"
						/>
					</label>
					<label class="space-y-1">
						<span class="text-[var(--text-muted)]">Radius ({radius}%)</span>
						<input type="range" min="0" max="50" bind:value={radius} class="mt-2 w-full" />
					</label>
					<label class="flex items-center gap-2">
						<input type="color" bind:value={bgColor} class="h-7 w-10 cursor-pointer rounded" />
						<span class="text-[var(--text-muted)]">Background</span>
					</label>
					<label class="flex items-center gap-2">
						<input type="color" bind:value={textColor} class="h-7 w-10 cursor-pointer rounded" />
						<span class="text-[var(--text-muted)]">Text</span>
					</label>
				</div>

				<div class="grid grid-cols-2 gap-3 text-xs">
					<label class="space-y-1">
						<span class="text-[var(--text-muted)]">App Name</span>
						<input bind:value={appName} type="text" class="wb-input h-8 w-full rounded-lg px-2.5" />
					</label>
					<label class="space-y-1">
						<span class="text-[var(--text-muted)]">Short Name</span>
						<input
							bind:value={shortName}
							type="text"
							class="wb-input h-8 w-full rounded-lg px-2.5"
						/>
					</label>
				</div>

				<div class="wb-well grid grid-cols-3 gap-2.5 rounded-lg p-3 sm:grid-cols-5">
					{#each FAVICON_SIZES as size (size)}
						<button
							type="button"
							onclick={() => downloadPng(size)}
							class="flex cursor-pointer flex-col items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-2.5 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]"
						>
							<div class="flex h-10 w-10 items-center justify-center">
								<img
									src={previewSrc}
									alt="Favicon {size}px"
									width={Math.min(size, 40)}
									height={Math.min(size, 40)}
									class="rounded-sm object-contain"
								/>
							</div>
							<span
								class="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--text-secondary)]"
							>
								<Download class="h-2.5 w-2.5" />{size}px
							</span>
						</button>
					{/each}
				</div>
			</div>
		</WorkbenchCard>

		<WorkbenchCard title="HTML & Webmanifest" label="CODE">
			<div class="space-y-4 p-4">
				<div class="space-y-1.5">
					<div class="flex items-center justify-between text-xs">
						<span class="font-medium text-[var(--text-secondary)]">HTML &lt;head&gt; Tags</span>
						<CopyButton text={htmlTags} variant="ghost" />
					</div>
					<pre
						class="wb-well code-editor overflow-x-auto rounded-lg p-3 text-[11px]">{htmlTags}</pre>
				</div>

				<div class="space-y-1.5">
					<div class="flex items-center justify-between text-xs">
						<span class="font-medium text-[var(--text-secondary)]">site.webmanifest</span>
						<div class="flex items-center gap-1">
							<button
								type="button"
								onclick={() =>
									downloadTextFile(manifestJson, 'site.webmanifest', 'application/json')}
								class="wb-icon-btn h-7 w-7"
								aria-label="Download site.webmanifest"
							>
								<Download class="h-3.5 w-3.5" />
							</button>
							<CopyButton text={manifestJson} variant="ghost" />
						</div>
					</div>
					<pre
						class="wb-well code-editor overflow-x-auto rounded-lg p-3 text-[11px]">{manifestJson}</pre>
				</div>
			</div>
		</WorkbenchCard>
	</div>
</ToolPageShell>
