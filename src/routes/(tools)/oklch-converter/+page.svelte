<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import {
		formatTailwindV4Theme,
		generateTailwindScale,
		oklchToFormats,
		parseColorToOklch
	} from '#lib/tools/oklch-converter/engine';
	import { AlertCircle, CheckCircle2 } from '@lucide/svelte';

	const tool = getToolBySlug('oklch-converter')!;

	let colorInput = $state('#3b82f6');
	let lPct = $state(62.31);
	let chroma = $state(0.214);
	let hue = $state(259.82);
	let tokenName = $state('brand');
	let parseError = $state('');

	const formats = $derived(oklchToFormats(lPct / 100, chroma, hue));
	const shades = $derived(generateTailwindScale(chroma, hue));
	const themeCss = $derived(formatTailwindV4Theme(shades, tokenName));

	function applyColorInput(raw: string) {
		colorInput = raw;
		const parsed = parseColorToOklch(raw);
		if (!parsed.ok) {
			parseError = parsed.error;
			return;
		}
		parseError = '';
		lPct = Number((parsed.value.oklch.l * 100).toFixed(2));
		chroma = parsed.value.oklch.c;
		hue = parsed.value.oklch.h;
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-5 grid gap-5 lg:grid-cols-12">
		<div class="lg:col-span-5">
			<WorkbenchCard title="Color Input & OKLCH Sliders" label="OKLCH" showIcon>
				<div class="space-y-4 p-4">
					<div class="flex items-center gap-3">
						<div
							class="h-12 w-12 shrink-0 rounded-lg border border-[var(--border-hairline)] shadow-xs"
							style={`background-color: ${formats.hex};`}
						></div>
						<div class="min-w-0 flex-1">
							<input
								type="text"
								value={colorInput}
								oninput={(e) => applyColorInput(e.currentTarget.value)}
								aria-label="Color input"
								placeholder="#3b82f6 or oklch(62% 0.21 260)"
								class="wb-input code-editor h-9 w-full rounded-lg px-3 text-xs"
							/>
							{#if parseError}
								<p class="mt-1 flex items-center gap-1 text-[11px] text-rose-500">
									<AlertCircle class="h-3 w-3 shrink-0" />{parseError}
								</p>
							{/if}
						</div>
					</div>

					<div class="space-y-3">
						<label class="block text-xs">
							<div class="mb-1 flex justify-between text-[var(--text-secondary)]">
								<span>Lightness (L)</span>
								<span class="font-mono text-[var(--text-primary)]">{lPct.toFixed(1)}%</span>
							</div>
							<input
								bind:value={lPct}
								type="range"
								min="0"
								max="100"
								step="0.5"
								class="w-full accent-[var(--accent)]"
							/>
						</label>

						<label class="block text-xs">
							<div class="mb-1 flex justify-between text-[var(--text-secondary)]">
								<span>Chroma (C)</span>
								<span class="font-mono text-[var(--text-primary)]">{chroma.toFixed(4)}</span>
							</div>
							<input
								bind:value={chroma}
								type="range"
								min="0"
								max="0.37"
								step="0.002"
								class="w-full accent-[var(--accent)]"
							/>
						</label>

						<label class="block text-xs">
							<div class="mb-1 flex justify-between text-[var(--text-secondary)]">
								<span>Hue (H)</span>
								<span class="font-mono text-[var(--text-primary)]">{hue.toFixed(1)}°</span>
							</div>
							<input
								bind:value={hue}
								type="range"
								min="0"
								max="360"
								step="1"
								class="w-full accent-[var(--accent)]"
							/>
						</label>
					</div>

					<div class="space-y-2 border-t border-[var(--border-hairline)] pt-3">
						{#each [{ label: 'OKLCH', value: formats.oklchCss }, { label: 'HEX', value: formats.hex }, { label: 'RGB', value: formats.rgbCss }, { label: 'HSL', value: formats.hslCss }] as row (row.label)}
							<div
								class="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1.5"
							>
								<span class="text-[10px] font-semibold text-[var(--text-muted)] uppercase">
									{row.label}
								</span>
								<code class="truncate font-mono text-xs text-[var(--text-primary)]">
									{row.value}
								</code>
								<CopyButton text={row.value} variant="ghost" />
							</div>
						{/each}
					</div>
				</div>
				{#snippet footer()}
					{#if formats.inSrgbGamut}
						<span class="inline-flex items-center gap-1 text-emerald-500">
							<CheckCircle2 class="h-3.5 w-3.5" /> In sRGB gamut
						</span>
					{:else}
						<span class="inline-flex items-center gap-1 text-amber-500">
							<AlertCircle class="h-3.5 w-3.5" /> Wide gamut (P3) — HEX/RGB clamped to sRGB
						</span>
					{/if}
				{/snippet}
			</WorkbenchCard>
		</div>

		<div class="lg:col-span-7">
			<WorkbenchCard title="Tailwind CSS v4 Scale (50–950)" label="@THEME">
				{#snippet actions()}
					<div class="flex items-center gap-2">
						<input
							bind:value={tokenName}
							type="text"
							aria-label="Color token name"
							placeholder="brand"
							class="wb-input code-editor h-7 w-24 rounded px-2 text-xs"
						/>
						<CopyButton text={themeCss} variant="ghost" />
					</div>
				{/snippet}

				<div class="space-y-4 p-4">
					<div class="grid grid-cols-11 gap-1.5">
						{#each shades as shade (shade.step)}
							<button
								type="button"
								onclick={() => applyColorInput(shade.oklchCss)}
								title={`${shade.step}: ${shade.oklchCss}`}
								class="group flex flex-col items-center gap-1 text-center"
							>
								<span
									class="h-12 w-full rounded-md border border-black/10 transition-transform group-hover:scale-105 dark:border-white/10"
									style={`background-color: ${shade.hex};`}
								></span>
								<span class="font-mono text-[10px] text-[var(--text-muted)]">{shade.step}</span>
							</button>
						{/each}
					</div>

					<pre
						class="code-editor max-h-[260px] overflow-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-primary)]">{themeCss}</pre>
				</div>
			</WorkbenchCard>
		</div>
	</div>
</ToolPageShell>
