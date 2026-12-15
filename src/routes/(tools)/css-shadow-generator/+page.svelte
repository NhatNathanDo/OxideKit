<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import {
		buildBoxShadowCss,
		buildGradientCss,
		type GradientStop,
		type ShadowLayer
	} from '#lib/tools/css-shadow-generator/engine';
	import { Plus, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('css-shadow-generator')!;

	let mode = $state('shadow');
	let layers = $state<ShadowLayer[]>([
		{ x: 0, y: 12, blur: 28, spread: -6, color: '#000000', opacity: 0.18, inset: false }
	]);

	let gradType = $state('linear');
	let gradAngle = $state(135);
	let stops = $state<GradientStop[]>([
		{ color: '#6366f1', position: 0 },
		{ color: '#ec4899', position: 100 }
	]);

	const shadowOut = $derived(buildBoxShadowCss(layers));
	const gradOut = $derived(buildGradientCss(gradType as 'linear' | 'radial', gradAngle, stops));
	const activeCss = $derived(mode === 'shadow' ? shadowOut.cssRule : gradOut.cssRule);
	const activeTw = $derived(mode === 'shadow' ? shadowOut.tailwindClass : gradOut.tailwindClass);
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<UiTabs
			bind:value={mode}
			items={[
				{ value: 'shadow', label: 'Box Shadow' },
				{ value: 'gradient', label: 'CSS Gradient' }
			]}
		/>
		<CopyButton text={activeCss} label="Copy CSS" variant="primary" />
	</div>

	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard
			title={mode === 'shadow' ? 'Shadow Layers' : 'Gradient Stops'}
			label="CONTROLS"
			showIcon
		>
			<div class="space-y-4 p-4">
				{#if mode === 'shadow'}
					{#each layers as layer, idx (idx)}
						<div class="wb-well space-y-2.5 rounded-lg p-3 text-xs">
							<div class="flex items-center justify-between">
								<span class="font-medium text-[var(--text-primary)]">Layer {idx + 1}</span>
								<div class="flex items-center gap-2">
									<UiSwitch bind:checked={layer.inset} label="Inset" />
									{#if layers.length > 1}
										<button
											type="button"
											onclick={() => (layers = layers.filter((_, i) => i !== idx))}
											aria-label="Remove layer"
											class="wb-icon-btn h-7 w-7"
										>
											<Trash2 class="h-3.5 w-3.5" />
										</button>
									{/if}
								</div>
							</div>
							<div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
								<label class="space-y-1">
									<span class="text-[11px] text-[var(--text-muted)]">X ({layer.x}px)</span>
									<input type="range" min="-50" max="50" bind:value={layer.x} class="w-full" />
								</label>
								<label class="space-y-1">
									<span class="text-[11px] text-[var(--text-muted)]">Y ({layer.y}px)</span>
									<input type="range" min="-50" max="50" bind:value={layer.y} class="w-full" />
								</label>
								<label class="space-y-1">
									<span class="text-[11px] text-[var(--text-muted)]">Blur ({layer.blur}px)</span>
									<input type="range" min="0" max="100" bind:value={layer.blur} class="w-full" />
								</label>
								<label class="space-y-1">
									<span class="text-[11px] text-[var(--text-muted)]">
										Spread ({layer.spread}px)
									</span>
									<input type="range" min="-30" max="30" bind:value={layer.spread} class="w-full" />
								</label>
							</div>
							<div class="flex items-center gap-3">
								<input
									type="color"
									bind:value={layer.color}
									class="h-7 w-10 cursor-pointer rounded"
								/>
								<label class="flex flex-1 items-center gap-2">
									<span class="text-[11px] text-[var(--text-muted)]">
										Opacity ({layer.opacity})
									</span>
									<input
										type="range"
										min="0"
										max="1"
										step="0.02"
										bind:value={layer.opacity}
										class="flex-1"
									/>
								</label>
							</div>
						</div>
					{/each}
					<button
						type="button"
						onclick={() =>
							(layers = [
								...layers,
								{ x: 0, y: 4, blur: 12, spread: 0, color: '#000000', opacity: 0.1, inset: false }
							])}
						class="wb-btn w-full"
					>
						<Plus class="h-3.5 w-3.5" /><span>Add Shadow Layer</span>
					</button>
				{:else}
					<div class="flex flex-wrap items-center gap-3">
						<UiTabs
							bind:value={gradType}
							items={[
								{ value: 'linear', label: 'Linear' },
								{ value: 'radial', label: 'Radial' }
							]}
						/>
						{#if gradType === 'linear'}
							<label class="flex flex-1 items-center gap-2 text-xs">
								<span class="text-[var(--text-muted)]">Angle ({gradAngle}°)</span>
								<input type="range" min="0" max="360" bind:value={gradAngle} class="flex-1" />
							</label>
						{/if}
					</div>
					{#each stops as stop, idx (idx)}
						<div class="wb-well flex items-center gap-3 rounded-lg p-2.5 text-xs">
							<input type="color" bind:value={stop.color} class="h-7 w-10 cursor-pointer rounded" />
							<input type="range" min="0" max="100" bind:value={stop.position} class="flex-1" />
							<span class="w-10 font-mono text-[11px]">{stop.position}%</span>
							{#if stops.length > 2}
								<button
									type="button"
									onclick={() => (stops = stops.filter((_, i) => i !== idx))}
									class="wb-icon-btn h-7 w-7"
									aria-label="Remove stop"
								>
									<Trash2 class="h-3.5 w-3.5" />
								</button>
							{/if}
						</div>
					{/each}
					<button
						type="button"
						onclick={() => (stops = [...stops, { color: '#3b82f6', position: 50 }])}
						class="wb-btn w-full"
					>
						<Plus class="h-3.5 w-3.5" /><span>Add Color Stop</span>
					</button>
				{/if}
			</div>
		</WorkbenchCard>

		<WorkbenchCard title="Live Preview & Code" label="PREVIEW">
			<div class="flex flex-col gap-4 p-4">
				<div
					class="flex h-52 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
				>
					{#if mode === 'shadow'}
						<div
							class="h-28 w-44 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
							style="box-shadow: {shadowOut.cssValue};"
						></div>
					{:else}
						<div class="h-36 w-56 rounded-xl" style="background: {gradOut.cssValue};"></div>
					{/if}
				</div>

				<div class="space-y-2">
					<div class="flex items-center justify-between text-xs">
						<span class="font-medium text-[var(--text-secondary)]">CSS Rule</span>
						<CopyButton text={activeCss} variant="ghost" />
					</div>
					<pre class="wb-well code-editor overflow-x-auto rounded-lg p-3 text-xs">{activeCss}</pre>
				</div>

				<div class="space-y-2">
					<div class="flex items-center justify-between text-xs">
						<span class="font-medium text-[var(--text-secondary)]">Tailwind Class</span>
						<CopyButton text={activeTw} variant="ghost" />
					</div>
					<pre class="wb-well code-editor overflow-x-auto rounded-lg p-3 text-xs">{activeTw}</pre>
				</div>
			</div>
		</WorkbenchCard>
	</div>
</ToolPageShell>
