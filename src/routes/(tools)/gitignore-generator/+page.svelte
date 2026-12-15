<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { buildGitignore, GITIGNORE_TEMPLATES } from '#lib/tools/gitignore-generator/engine';
	import { downloadTextFile } from '#lib/utils/file';
	import { Check, Download } from '@lucide/svelte';

	const tool = getToolBySlug('gitignore-generator')!;

	let selected = $state<string[]>(['node', 'sveltekit', 'macos', 'vscode']);
	let customLines = $state('');

	function toggle(id: string) {
		if (selected.includes(id)) {
			selected = selected.filter((s) => s !== id);
		} else {
			selected = [...selected, id];
		}
	}

	const output = $derived(buildGitignore(selected, customLines));
</script>

<ToolPageShell {tool}>
	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Templates & Custom Rules" label="PRESETS" showIcon>
			<div class="space-y-4 p-4">
				<div class="flex flex-wrap gap-2">
					{#each GITIGNORE_TEMPLATES as tpl (tpl.id)}
						{@const active = selected.includes(tpl.id)}
						<button
							type="button"
							onclick={() => toggle(tpl.id)}
							class="wb-btn {active ? 'wb-btn-primary' : ''}"
						>
							{#if active}
								<Check class="h-3.5 w-3.5" />
							{/if}
							<span>{tpl.label}</span>
						</button>
					{/each}
				</div>

				<div>
					<label
						class="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
						for="gi-custom"
					>
						Custom Patterns (one per line)
					</label>
					<textarea
						id="gi-custom"
						bind:value={customLines}
						spellcheck="false"
						placeholder="*.local&#10;tmp/"
						class="wb-input code-editor h-32 w-full resize-none rounded-lg p-3 text-xs"></textarea>
				</div>
			</div>
		</WorkbenchCard>

		<WorkbenchCard title="Generated .gitignore" label="OUTPUT">
			{#snippet actions()}
				<button
					type="button"
					disabled={!output}
					onclick={() => downloadTextFile(output, '.gitignore', 'text/plain')}
					class="wb-icon-btn h-7 w-7"
					aria-label="Download .gitignore"
				>
					<Download class="h-3.5 w-3.5" />
				</button>
				<CopyButton text={output} variant="primary" />
			{/snippet}
			<textarea
				readonly
				value={output}
				spellcheck="false"
				aria-label="Generated .gitignore"
				placeholder="Select at least one template..."
				class="code-editor min-h-[400px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
