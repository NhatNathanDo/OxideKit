<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import JsonCodeEditor from '#lib/components/tools/JsonCodeEditor.svelte';
	import JsonTreeNodeView from '#lib/components/tools/JsonTreeNodeView.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { loadDraft, saveDraft } from '#lib/stores/draft.svelte';
	import {
		filterJsonTree,
		filterJsonValue,
		formatJson,
		getCursorLineCol,
		minifyJson,
		repairJson,
		type CursorLineCol,
		type JsonIndent
	} from '#lib/tools/json-formatter/engine';
	import { parseJsonTree } from '#lib/tools/json-tree/engine';
	import { formatBytes } from '#lib/tools/types';
	import { downloadTextFile, readUploadedTextFile } from '#lib/utils/file';
	import {
		AlertCircle,
		Check,
		ChevronsDownUp,
		ChevronsUpDown,
		Download,
		FileCode2,
		Filter,
		Minimize2,
		Sparkles,
		Trash2,
		Upload,
		Wrench,
		X
	} from '@lucide/svelte';

	const tool = getToolBySlug('json-formatter')!;

	let input = $state(loadDraft('json-formatter'));
	$effect(() => saveDraft('json-formatter', input));

	let mode = $state('format');
	let viewMode = $state('code');
	let indent = $state('2');
	let sortKeys = $state(false);
	let filterQuery = $state('');
	let filterOnly = $state(false);
	let uploadError = $state('');
	let fileInput: HTMLInputElement | undefined = $state();

	let inCursor = $state<CursorLineCol>({ line: 1, column: 1 });
	let outCursor = $state<CursorLineCol>({ line: 1, column: 1 });
	let selectedPath = $state('$');
	let expandControl = $state<{ open: boolean; seq: number } | null>(null);
	let expandSeq = 0;

	const SAMPLE_JSON = `{"service":"oxidekit","version":1,"local":true,"deprecated":false,"maintainer":null,"tools":["json","jwt","regex"],"limits":{"softMB":2,"hardMB":10}}`;

	const result = $derived(
		mode === 'format'
			? formatJson(input, { indent: indent as JsonIndent, sortKeys })
			: minifyJson(input)
	);

	const displayOutput = $derived.by(() => {
		if (!result.ok || !result.value) return '';
		if (!filterOnly || !filterQuery.trim()) return result.value;
		try {
			const parsed: unknown = JSON.parse(result.value);
			const filtered = filterJsonValue(parsed, filterQuery);
			if (filtered === undefined) return '';
			const space = mode === 'compact' ? undefined : indent === 'tab' ? '\t' : Number(indent);
			return JSON.stringify(filtered, null, space);
		} catch {
			return result.value;
		}
	});

	const matchCount = $derived.by(() => {
		const q = filterQuery.trim().toLowerCase();
		if (!q || !displayOutput) return 0;
		const hay = displayOutput.toLowerCase();
		let count = 0;
		let pos = 0;
		while ((pos = hay.indexOf(q, pos)) !== -1) {
			count++;
			pos += q.length;
		}
		return count;
	});

	const treeResult = $derived(
		viewMode === 'tree' && result.ok && result.value
			? parseJsonTree(result.value)
			: { ok: false as const, error: '' }
	);

	const filteredTree = $derived.by(() => {
		if (!treeResult.ok) return { node: null, matchCount: 0 };
		return filterJsonTree(treeResult.value, filterQuery);
	});

	const activeTreeExpand = $derived(filterQuery.trim() ? { open: true, seq: -1 } : expandControl);

	function formatInputInPlace() {
		const res = formatJson(input, { indent: indent as JsonIndent, sortKeys });
		if (res.ok && res.value) {
			input = res.value;
			inCursor = { line: 1, column: 1 };
		}
	}

	function compactInputInPlace() {
		const res = minifyJson(input);
		if (res.ok && res.value) {
			input = res.value;
			inCursor = { line: 1, column: 1 };
		}
	}

	function repairInputInPlace() {
		const res = repairJson(input, indent as JsonIndent);
		if (res.ok && res.value) {
			input = res.value;
			inCursor = { line: 1, column: 1 };
			uploadError = '';
		} else if (!res.ok) {
			uploadError = res.error;
		}
	}

	function triggerExpandAll(open: boolean) {
		expandSeq += 1;
		expandControl = { open, seq: expandSeq };
	}

	async function handleSelectPath(path: string) {
		selectedPath = path;
		try {
			await navigator.clipboard.writeText(path);
		} catch {
			// ignore clipboard errors in restricted contexts
		}
	}

	async function handleFileUpload(event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		const file = target.files?.[0];
		if (!file) return;
		uploadError = '';
		const res = await readUploadedTextFile(file);
		if (res.ok) input = res.text;
		else uploadError = res.error;
		target.value = '';
	}

	function syncTextCursor(event: Event) {
		const el = event.currentTarget as HTMLTextAreaElement;
		outCursor = getCursorLineCol(el.value, el.selectionStart ?? 0);
	}
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<UiTabs
				bind:value={mode}
				items={[
					{ value: 'format', label: 'Format' },
					{ value: 'compact', label: 'Compact' }
				]}
			/>
			{#if mode === 'format'}
				<UiSelect
					bind:value={indent}
					ariaLabel="Indentation"
					options={[
						{ value: '2', label: '2 spaces' },
						{ value: '4', label: '4 spaces' },
						{ value: 'tab', label: 'Tabs' }
					]}
				/>
				<UiSwitch bind:checked={sortKeys} label="Sort keys" />
			{/if}

			<div class="wb-input flex h-8 items-center gap-1.5 rounded-lg px-2.5">
				<Filter class="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
				<input
					type="text"
					bind:value={filterQuery}
					placeholder="Filter keys or values..."
					aria-label="Filter JSON"
					class="w-36 bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] sm:w-44"
				/>
				{#if filterQuery}
					{#if viewMode !== 'tree'}
						<span class="font-mono text-[10px] text-[var(--text-muted)]">
							{matchCount}
						</span>
					{/if}
					<button
						type="button"
						onclick={() => (filterQuery = '')}
						aria-label="Clear filter"
						class="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
					>
						<X class="h-3 w-3" />
					</button>
				{/if}
			</div>

			{#if filterQuery && viewMode !== 'tree'}
				<UiSwitch bind:checked={filterOnly} label="Filter only" />
			{/if}
		</div>

		<div class="flex flex-wrap items-center gap-1.5">
			<input
				bind:this={fileInput}
				type="file"
				accept=".json,.txt"
				onchange={handleFileUpload}
				class="hidden"
			/>
			<button type="button" onclick={() => (input = SAMPLE_JSON)} class="wb-btn">
				<FileCode2 class="h-3.5 w-3.5" /><span>Sample</span>
			</button>
			<UiTooltip text="Upload .json">
				<button
					type="button"
					onclick={() => fileInput?.click()}
					aria-label="Upload JSON"
					class="wb-icon-btn"
				>
					<Upload class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
			<UiTooltip text="Download">
				<button
					type="button"
					disabled={!result.ok || !displayOutput}
					aria-label="Download JSON"
					onclick={() =>
						result.ok &&
						downloadTextFile(
							displayOutput,
							mode === 'compact' ? 'compact.json' : 'formatted.json',
							'application/json'
						)}
					class="wb-icon-btn"
				>
					<Download class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
			<CopyButton text={result.ok ? displayOutput : ''} variant="primary" />
			<UiTooltip text="Clear">
				<button
					type="button"
					disabled={!input}
					aria-label="Clear"
					onclick={() => {
						input = '';
						filterQuery = '';
						uploadError = '';
						inCursor = { line: 1, column: 1 };
						outCursor = { line: 1, column: 1 };
					}}
					class="wb-icon-btn"
				>
					<Trash2 class="h-3.5 w-3.5" />
				</button>
			</UiTooltip>
		</div>
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Input JSON" label="JSON" showIcon>
			{#snippet actions()}
				<UiTooltip text="Repair JSON: fix quotes, comments, trailing commas, JSONP, JS objects">
					<button
						type="button"
						disabled={!input.trim()}
						onclick={repairInputInPlace}
						class="wb-btn h-6 px-2 text-[11px] {!result.ok && input.trim()
							? 'border-amber-500/50 text-amber-600 dark:text-amber-400'
							: ''}"
					>
						<Wrench class="h-3 w-3" /><span>Repair</span>
					</button>
				</UiTooltip>
				<UiTooltip text="Format input in-place">
					<button
						type="button"
						disabled={!result.ok || !input.trim()}
						onclick={formatInputInPlace}
						class="wb-btn h-6 px-2 text-[11px]"
					>
						<Sparkles class="h-3 w-3" /><span>Format</span>
					</button>
				</UiTooltip>
				<UiTooltip text="Compact input in-place">
					<button
						type="button"
						disabled={!result.ok || !input.trim()}
						onclick={compactInputInPlace}
						class="wb-btn h-6 px-2 text-[11px]"
					>
						<Minimize2 class="h-3 w-3" /><span>Compact</span>
					</button>
				</UiTooltip>
			{/snippet}

			<JsonCodeEditor
				id="json-in"
				bind:value={input}
				bind:cursor={inCursor}
				errorLine={!result.ok ? result.line : undefined}
				ariaLabel="Input JSON"
				placeholder={'Paste JSON here, e.g. {"hello":"world"}'}
			/>

			{#snippet footer()}
				<span class="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
					Ln: {inCursor.line} &nbsp;Col: {inCursor.column}
				</span>

				<div class="flex items-center gap-2">
					{#if uploadError}
						<span class="inline-flex items-center gap-1 text-rose-500">
							<AlertCircle class="h-3.5 w-3.5" />{uploadError}
						</span>
					{:else if input.trim() && !result.ok}
						<span class="inline-flex items-center gap-1 font-mono text-rose-500">
							<AlertCircle class="h-3.5 w-3.5 shrink-0" />
							{#if result.line}Line {result.line}, Col {result.column}:
							{/if}{result.error}
						</span>
					{:else if input.trim() && result.ok && result.meta}
						<span class="inline-flex items-center gap-1 text-emerald-500">
							<Check class="h-3.5 w-3.5" />Valid JSON
						</span>
						<span class="font-mono text-[11px] text-[var(--text-muted)]">
							{formatBytes(result.meta.inputBytes)}
						</span>
					{:else}
						<span class="text-[var(--text-muted)]">Waiting for JSON input</span>
					{/if}
				</div>
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard
			title={mode === 'format' ? 'Formatted Output' : 'Compacted Output'}
			label={viewMode.toUpperCase()}
		>
			{#snippet actions()}
				<UiTabs
					bind:value={viewMode}
					items={[
						{ value: 'code', label: 'Code' },
						{ value: 'tree', label: 'Tree' },
						{ value: 'text', label: 'Text' }
					]}
				/>
				{#if viewMode === 'tree' && treeResult.ok}
					<UiTooltip text="Expand all">
						<button
							type="button"
							aria-label="Expand all"
							onclick={() => triggerExpandAll(true)}
							class="wb-icon-btn h-7 w-7"
						>
							<ChevronsUpDown class="h-3.5 w-3.5" />
						</button>
					</UiTooltip>
					<UiTooltip text="Collapse all">
						<button
							type="button"
							aria-label="Collapse all"
							onclick={() => triggerExpandAll(false)}
							class="wb-icon-btn h-7 w-7"
						>
							<ChevronsDownUp class="h-3.5 w-3.5" />
						</button>
					</UiTooltip>
				{/if}
				<CopyButton text={result.ok ? displayOutput : ''} variant="ghost" />
			{/snippet}

			{#if viewMode === 'code'}
				<JsonCodeEditor
					id="json-out"
					readonly
					value={displayOutput}
					bind:cursor={outCursor}
					highlightQuery={filterQuery}
					ariaLabel="Output JSON"
					placeholder={filterOnly && filterQuery
						? 'No matching keys or values.'
						: 'Formatted output...'}
				/>
			{:else if viewMode === 'tree'}
				<div class="max-h-[540px] min-h-[440px] flex-1 overflow-auto p-3">
					{#if treeResult.ok && filteredTree.node}
						<JsonTreeNodeView
							node={filteredTree.node}
							onSelectPath={handleSelectPath}
							expandControl={activeTreeExpand}
						/>
					{:else if treeResult.ok && filterQuery.trim()}
						<div class="py-12 text-center text-xs text-[var(--text-muted)]">
							No nodes match "{filterQuery}".
						</div>
					{:else}
						<div class="py-12 text-center text-xs text-[var(--text-muted)]">
							Valid JSON required to render tree.
						</div>
					{/if}
				</div>
			{:else}
				<textarea
					id="json-out-text"
					readonly
					value={displayOutput}
					spellcheck="false"
					aria-label="Output JSON Text"
					placeholder="Plain text output..."
					onclick={syncTextCursor}
					onkeyup={syncTextCursor}
					onselect={syncTextCursor}
					onfocus={syncTextCursor}
					class="code-editor min-h-[440px] w-full flex-1 resize-none bg-transparent p-3.5 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
				></textarea>
			{/if}

			{#snippet footer()}
				{#if viewMode === 'tree'}
					<span class="truncate font-mono text-[11px] text-[var(--text-muted)]">
						{#if filterQuery.trim()}
							{filteredTree.matchCount} match{filteredTree.matchCount === 1 ? '' : 'es'}
						{:else}
							Path: <span class="text-emerald-500">{selectedPath}</span>
						{/if}
					</span>
				{:else}
					<span class="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
						Ln: {outCursor.line} &nbsp;Col: {outCursor.column}
					</span>
				{/if}

				<div class="flex items-center gap-2">
					{#if input.trim() && result.ok && result.meta}
						<span class="text-[var(--text-muted)]">
							{mode === 'format' ? 'Pretty printed' : 'Compacted'}
						</span>
						<span class="font-mono text-[11px] text-[var(--text-muted)]">
							{formatBytes(result.meta.outputBytes)}
						</span>
					{:else}
						<span class="text-[var(--text-muted)]">Ready</span>
					{/if}
				</div>
			{/snippet}
		</WorkbenchCard>
	</div>
</ToolPageShell>
