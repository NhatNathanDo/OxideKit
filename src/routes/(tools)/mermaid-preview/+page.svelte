<script lang="ts">
	import { browser } from '$app/env';
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { theme } from '#lib/stores/theme.svelte';
	import {
		MERMAID_PRESETS,
		prepareSvgForDownload,
		validateMermaidInput
	} from '#lib/tools/mermaid-preview/engine';
	import { AlertCircle, Download, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('mermaid-preview')!;

	let code = $state(MERMAID_PRESETS[0].code);
	let renderedSvg = $state('');
	let previewUrl = $state('');
	let renderError = $state('');
	let isRendering = $state(false);
	let renderCounter = 0;

	const validation = $derived(validateMermaidInput(code));

	function updatePreviewUrl(svg: string) {
		if (previewUrl) URL.revokeObjectURL(previewUrl);
		previewUrl = svg
			? URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
			: '';
	}

	$effect(() => {
		if (!browser) return;
		const currentCode = code;
		const darkMode = theme.dark;
		const check = validateMermaidInput(currentCode);

		if (!check.ok) {
			renderedSvg = '';
			updatePreviewUrl('');
			renderError = currentCode.trim() ? check.error : '';
			return;
		}

		let cancelled = false;
		const runId = ++renderCounter;
		isRendering = true;

		const timer = setTimeout(() => {
			void (async () => {
				try {
					const { default: mermaid } = await import('mermaid');
					if (cancelled) return;

					mermaid.initialize({
						startOnLoad: false,
						securityLevel: 'strict',
						theme: darkMode ? 'dark' : 'neutral',
						fontFamily: 'Inter, system-ui, sans-serif'
					});

					const { svg } = await mermaid.render(`oxidekit-mmd-${runId}`, currentCode.trim());
					if (cancelled) return;

					const cleanSvg = prepareSvgForDownload(svg);
					renderedSvg = cleanSvg;
					updatePreviewUrl(cleanSvg);
					renderError = '';
				} catch (err) {
					if (cancelled) return;
					renderedSvg = '';
					updatePreviewUrl('');
					renderError = err instanceof Error ? err.message : 'Unable to render Mermaid syntax.';
				} finally {
					if (!cancelled) isRendering = false;
				}
			})();
		}, 160);

		return () => {
			cancelled = true;
			clearTimeout(timer);
		};
	});

	function downloadSvg() {
		if (!renderedSvg) return;
		const blob = new Blob([renderedSvg], { type: 'image/svg+xml;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = 'oxidekit-diagram.svg';
		a.click();
		URL.revokeObjectURL(url);
	}

	function downloadPng() {
		if (!renderedSvg) return;
		const blob = new Blob([renderedSvg], { type: 'image/svg+xml;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const img = new window.Image();

		img.onload = () => {
			const width = Math.max(1, Math.ceil(img.naturalWidth || 800));
			const height = Math.max(1, Math.ceil(img.naturalHeight || 600));
			const scale = 2;

			const canvas = document.createElement('canvas');
			canvas.width = width * scale;
			canvas.height = height * scale;
			const ctx = canvas.getContext('2d');
			if (ctx) {
				ctx.fillStyle = theme.dark ? '#151515' : '#ffffff';
				ctx.fillRect(0, 0, canvas.width, canvas.height);
				ctx.scale(scale, scale);
				ctx.drawImage(img, 0, 0, width, height);
				canvas.toBlob((pngBlob) => {
					if (!pngBlob) return;
					const pngUrl = URL.createObjectURL(pngBlob);
					const a = document.createElement('a');
					a.href = pngUrl;
					a.download = 'oxidekit-diagram.png';
					a.click();
					URL.revokeObjectURL(pngUrl);
				}, 'image/png');
			}
			URL.revokeObjectURL(url);
		};
		img.onerror = () => URL.revokeObjectURL(url);
		img.src = url;
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-1.5">
			{#each MERMAID_PRESETS as preset (preset.id)}
				<button type="button" onclick={() => (code = preset.code)} class="wb-btn">
					{preset.label}
				</button>
			{/each}
		</div>

		<div class="flex items-center gap-1.5">
			<button
				type="button"
				disabled={!renderedSvg}
				onclick={downloadSvg}
				class="wb-btn wb-btn-primary"
			>
				<Download class="h-3.5 w-3.5" /><span>SVG</span>
			</button>
			<button type="button" disabled={!renderedSvg} onclick={downloadPng} class="wb-btn">
				<Download class="h-3.5 w-3.5" /><span>PNG 2×</span>
			</button>
			<UiTooltip text="Clear">
				<button
					type="button"
					disabled={!code}
					aria-label="Clear"
					onclick={() => (code = '')}
					class="wb-icon-btn"
				>
					<Trash2 class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
		</div>
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard
			title="Mermaid Syntax"
			label={validation.ok ? validation.value.diagramType.toUpperCase() : 'MERMAID'}
			showIcon
		>
			{#snippet actions()}
				<CopyButton text={code} variant="ghost" />
			{/snippet}
			<textarea
				bind:value={code}
				spellcheck="false"
				aria-label="Mermaid diagram syntax"
				placeholder="flowchart LR&#10;  A[Start] --> B[End]"
				class="code-editor min-h-[420px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if renderError}
					<span class="inline-flex items-center gap-1 font-mono text-rose-500">
						<AlertCircle class="h-3.5 w-3.5 shrink-0" />{renderError}
					</span>
				{:else if validation.ok}
					<span class="text-[var(--text-muted)]">
						{validation.value.diagramType} · {validation.value.lineCount} lines · Strict XSS sandbox
					</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="Live Diagram Preview" label={isRendering ? 'RENDERING…' : 'SVG'}>
			{#snippet actions()}
				<CopyButton text={renderedSvg} variant="ghost" />
			{/snippet}
			<div class="flex min-h-[420px] flex-1 items-center justify-center overflow-auto p-5">
				{#if previewUrl}
					<img
						src={previewUrl}
						alt="Rendered Mermaid diagram"
						class="max-h-[480px] max-w-full object-contain"
					/>
				{:else if !isRendering && !renderError}
					<p class="text-xs text-[var(--text-muted)]">Diagram preview will appear here.</p>
				{/if}
			</div>
		</WorkbenchCard>
	</div>
</ToolPageShell>
