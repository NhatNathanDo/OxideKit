<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { generateOgMetaTags } from '#lib/tools/og-meta/engine';

	const tool = getToolBySlug('og-meta')!;

	let title = $state('OxideKit — Client-Side Developer Toolkit');
	let description = $state(
		'50+ fast, zero-auth developer utilities running 100% locally in your browser.'
	);
	let url = $state('https://oxidekit.vercel.app');
	let imageUrl = $state('https://oxidekit.vercel.app/og-cover.png');
	let siteName = $state('OxideKit');
	let twitterHandle = $state('@oxidekit');
	let cardType = $state<'summary_large_image' | 'summary'>('summary_large_image');
	let type = $state<'website' | 'article'>('website');

	const html = $derived(
		generateOgMetaTags({
			title,
			description,
			url,
			imageUrl,
			siteName,
			twitterHandle,
			cardType,
			type
		})
	);

	const domain = $derived.by(() => {
		try {
			return new URL(url).hostname;
		} catch {
			return 'example.com';
		}
	});
</script>

<ToolPageShell {tool}>
	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Metadata Fields" label="FORM">
			<div class="space-y-3 p-4 text-xs">
				<label class="block space-y-1">
					<span class="text-[var(--text-muted)]">Title ({title.length}/60)</span>
					<input bind:value={title} type="text" class="wb-input h-9 w-full rounded-lg px-3" />
				</label>
				<label class="block space-y-1">
					<span class="text-[var(--text-muted)]">Description ({description.length}/160)</span>
					<textarea
						bind:value={description}
						rows="3"
						class="wb-input w-full resize-none rounded-lg p-3"></textarea>
				</label>
				<label class="block space-y-1">
					<span class="text-[var(--text-muted)]">Canonical URL</span>
					<input
						bind:value={url}
						type="url"
						class="wb-input h-9 w-full rounded-lg px-3 font-mono"
					/>
				</label>
				<label class="block space-y-1">
					<span class="text-[var(--text-muted)]">OG Image URL</span>
					<input
						bind:value={imageUrl}
						type="url"
						class="wb-input h-9 w-full rounded-lg px-3 font-mono"
					/>
				</label>
				<div class="grid grid-cols-2 gap-3">
					<label class="space-y-1">
						<span class="text-[var(--text-muted)]">Site Name</span>
						<input bind:value={siteName} type="text" class="wb-input h-9 w-full rounded-lg px-3" />
					</label>
					<label class="space-y-1">
						<span class="text-[var(--text-muted)]">Twitter / X Handle</span>
						<input
							bind:value={twitterHandle}
							type="text"
							class="wb-input h-9 w-full rounded-lg px-3 font-mono"
						/>
					</label>
				</div>
				<div class="flex flex-wrap gap-2 pt-1">
					<UiSelect
						bind:value={type}
						ariaLabel="Open Graph type"
						options={[
							{ value: 'website', label: 'og:type = website' },
							{ value: 'article', label: 'og:type = article' }
						]}
					/>
					<UiSelect
						bind:value={cardType}
						ariaLabel="Twitter card type"
						options={[
							{ value: 'summary_large_image', label: 'summary_large_image' },
							{ value: 'summary', label: 'summary' }
						]}
					/>
				</div>
			</div>
		</WorkbenchCard>

		<div class="space-y-5">
			<WorkbenchCard title="Social Card Preview" label={domain}>
				<div class="p-4">
					<div
						class="overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
					>
						<div
							class="flex h-36 items-center justify-center border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 text-center font-mono text-[11px] text-[var(--text-muted)]"
						>
							{imageUrl || '1200 × 630 og:image'}
						</div>
						<div class="space-y-1 p-3.5">
							<div class="text-[11px] tracking-wide text-[var(--text-muted)] uppercase">
								{domain}
							</div>
							<div class="line-clamp-1 text-sm font-semibold text-[var(--text-primary)]">
								{title || 'Untitled Page'}
							</div>
							<div class="line-clamp-2 text-xs text-[var(--text-secondary)]">
								{description || 'No description provided.'}
							</div>
						</div>
					</div>
				</div>
			</WorkbenchCard>

			<WorkbenchCard title="HTML <head> Markup" label="HTML">
				{#snippet actions()}
					<CopyButton text={html} variant="ghost" />
				{/snippet}
				<textarea
					readonly
					value={html}
					aria-label="Generated meta tags"
					class="code-editor min-h-[220px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none"
				></textarea>
			</WorkbenchCard>
		</div>
	</div>
</ToolPageShell>
