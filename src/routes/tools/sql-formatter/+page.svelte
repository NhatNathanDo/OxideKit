<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import { formatSql } from '#lib/tools/sql-formatter/engine';
	import { FileCode2, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('sql-formatter')!;

	let input = $state(loadDraft('sql-formatter'));
	$effect(() => saveDraft('sql-formatter', input));
	let uppercaseKeywords = $state(true);

	const result = $derived(formatSql(input, uppercaseKeywords));
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<UiSwitch bind:checked={uppercaseKeywords} label="Uppercase SQL keywords" />
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={() =>
					(input =
						'select u.id, u.email, count(o.id) as orders from users u left join orders o on u.id = o.user_id where u.active = true and o.total > 50 group by u.id, u.email order by orders desc limit 25')}
				class="wb-btn"
			>
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<CopyButton text={result.ok ? result.value : ''} variant="primary" />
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
		<WorkbenchCard title="Raw SQL" label="SQL" showIcon>
			<textarea
				bind:value={input}
				spellcheck="false"
				aria-label="Raw SQL"
				placeholder="Paste SQL query..."
				class="code-editor min-h-[380px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>

		<WorkbenchCard title="Formatted SQL" label="SQL">
			{#snippet actions()}<CopyButton
					text={result.ok ? result.value : ''}
					variant="ghost"
				/>{/snippet}
			<textarea
				readonly
				value={result.ok ? result.value : ''}
				spellcheck="false"
				aria-label="Formatted SQL"
				placeholder="Formatted SQL..."
				class="code-editor min-h-[380px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
		</WorkbenchCard>
	</div>
</ToolPageShell>
