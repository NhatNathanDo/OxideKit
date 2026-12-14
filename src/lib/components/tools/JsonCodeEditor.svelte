<script lang="ts">
	import {
		getCursorLineCol,
		tokenizeJson,
		type CursorLineCol,
		type JsonToken
	} from '#lib/tools/json-formatter/engine';

	interface Props {
		value?: string;
		readonly?: boolean;
		placeholder?: string;
		ariaLabel?: string;
		id?: string;
		highlightQuery?: string;
		errorLine?: number;
		cursor?: CursorLineCol;
		class?: string;
	}

	let {
		value = $bindable(''),
		readonly = false,
		placeholder = '',
		ariaLabel = 'JSON editor',
		id,
		highlightQuery = '',
		errorLine,
		cursor = $bindable({ line: 1, column: 1 }),
		class: className = ''
	}: Props = $props();

	const LINE_HEIGHT = 22;
	const PADDING_TOP = 14;
	const HIGHLIGHT_CHAR_LIMIT = 250_000;

	let textareaEl: HTMLTextAreaElement | undefined = $state();
	let preEl: HTMLPreElement | undefined = $state();
	let gutterEl: HTMLDivElement | undefined = $state();
	let scrollTop = $state(0);
	let focused = $state(false);
	let lineHeights = $state<number[]>([]);

	const lines = $derived(value ? value.split('\n') : ['']);
	const lineNumbers = $derived(lines.map((_, i) => i + 1));
	const canHighlight = $derived(value.length <= HIGHLIGHT_CHAR_LIMIT);
	const tokenizedLines = $derived<JsonToken[][]>(
		canHighlight ? lines.map((line) => tokenizeJson(line)) : []
	);

	const queryLower = $derived(highlightQuery.trim().toLowerCase());

	const lineTops = $derived.by(() => {
		const tops: number[] = [];
		let acc = 0;
		for (let i = 0; i < lines.length; i++) {
			tops.push(acc);
			acc += lineHeights[i] ?? LINE_HEIGHT;
		}
		return tops;
	});

	function measureLineHeights() {
		if (!preEl) return;
		const children = preEl.children;
		const heights: number[] = [];
		for (let i = 0; i < children.length; i++) {
			const el = children[i] as HTMLElement;
			heights.push(el.getBoundingClientRect().height || LINE_HEIGHT);
		}
		lineHeights = heights;
	}

	$effect(() => {
		// Re-measure whenever content or highlight mode changes
		void lines;
		void canHighlight;
		queueMicrotask(measureLineHeights);
	});

	$effect(() => {
		if (!preEl || typeof ResizeObserver === 'undefined') return;
		const ro = new ResizeObserver(() => measureLineHeights());
		ro.observe(preEl);
		return () => ro.disconnect();
	});

	function splitMatches(text: string, q: string): Array<{ text: string; match: boolean }> {
		if (!q) return [{ text, match: false }];
		const lower = text.toLowerCase();
		const parts: Array<{ text: string; match: boolean }> = [];
		let pos = 0;
		while (pos < text.length) {
			const found = lower.indexOf(q, pos);
			if (found === -1) {
				parts.push({ text: text.slice(pos), match: false });
				break;
			}
			if (found > pos) {
				parts.push({ text: text.slice(pos, found), match: false });
			}
			parts.push({ text: text.slice(found, found + q.length), match: true });
			pos = found + q.length;
		}
		return parts;
	}

	function tokenClass(type: JsonToken['type']): string {
		switch (type) {
			case 'key':
				return 'text-indigo-700 dark:text-sky-300 font-medium';
			case 'string':
				return 'text-emerald-700 dark:text-emerald-400';
			case 'number':
				return 'text-blue-600 dark:text-cyan-400';
			case 'boolean':
				return 'text-amber-600 dark:text-amber-400 font-medium';
			case 'null':
				return 'text-rose-500 dark:text-rose-400';
			default:
				return 'text-[var(--text-secondary)]';
		}
	}

	function syncCursor() {
		if (!textareaEl) return;
		const pos = textareaEl.selectionStart ?? 0;
		cursor = getCursorLineCol(textareaEl.value, pos);
	}

	function handleScroll() {
		if (!textareaEl) return;
		scrollTop = textareaEl.scrollTop;
		if (preEl) {
			preEl.scrollTop = textareaEl.scrollTop;
		}
		if (gutterEl) {
			gutterEl.scrollTop = textareaEl.scrollTop;
		}
	}

	const activeLineTop = $derived(
		(lineTops[cursor.line - 1] ?? (cursor.line - 1) * LINE_HEIGHT) + PADDING_TOP - scrollTop
	);
	const activeLineHeight = $derived(lineHeights[cursor.line - 1] ?? LINE_HEIGHT);
	const errorLineTop = $derived(
		errorLine
			? (lineTops[errorLine - 1] ?? (errorLine - 1) * LINE_HEIGHT) + PADDING_TOP - scrollTop
			: null
	);
	const errorLineHeight = $derived(errorLine ? (lineHeights[errorLine - 1] ?? LINE_HEIGHT) : 0);
</script>

<div class="relative flex min-h-[440px] flex-1 overflow-hidden {className}">
	<!-- Line number gutter -->
	<div
		bind:this={gutterEl}
		aria-hidden="true"
		class="w-11 shrink-0 overflow-hidden border-r border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 py-[14px] pr-2 text-right font-mono text-[11px] leading-[22px] text-[var(--text-muted)] select-none"
	>
		{#each lineNumbers as ln, idx (ln)}
			<div
				style="height: {lineHeights[idx] ?? LINE_HEIGHT}px;"
				class="tabular-nums {ln === errorLine
					? 'font-semibold text-rose-500'
					: ln === cursor.line
						? 'font-semibold text-[var(--text-primary)]'
						: ''}"
			>
				{ln}
			</div>
		{/each}
	</div>

	<!-- Editor / Viewer surface -->
	<div class="relative flex-1 overflow-hidden">
		<!-- Active line highlight -->
		{#if value.length > 0 || focused}
			<div
				aria-hidden="true"
				style="top: {activeLineTop}px; height: {activeLineHeight}px;"
				class="pointer-events-none absolute right-0 left-0 {focused
					? 'bg-amber-400/12 dark:bg-white/[0.05]'
					: 'bg-amber-400/6 dark:bg-white/[0.025]'}"
			></div>
		{/if}

		<!-- Error line highlight -->
		{#if errorLineTop !== null}
			<div
				aria-hidden="true"
				style="top: {errorLineTop}px; height: {errorLineHeight}px;"
				class="pointer-events-none absolute right-0 left-0 bg-rose-500/12"
			></div>
		{/if}

		<!-- Syntax-highlighted layer (wrapped to match textarea) -->
		<pre
			bind:this={preEl}
			aria-hidden="true"
			class="pointer-events-none absolute inset-0 m-0 overflow-x-hidden overflow-y-auto p-[14px] font-mono text-[13px] leading-[22px] whitespace-pre-wrap"
			style="tab-size: 2; overflow-wrap: anywhere; word-break: break-word; scrollbar-gutter: stable;">{#if !value}<div
					class="min-h-[22px] text-[var(--text-muted)]">{placeholder}</div>{:else if canHighlight}{#each tokenizedLines as lineTokens, lineIdx (lineIdx)}<div
						class="min-h-[22px]">{#each lineTokens as tok, i (i)}{#if queryLower}{#each splitMatches(tok.text, queryLower) as seg, j (j)}{#if seg.match}<mark
											class="rounded-xs bg-amber-300/65 text-inherit dark:bg-amber-400/35"
											>{seg.text}</mark
										>{:else}<span class={tokenClass(tok.type)}>{seg.text}</span
										>{/if}{/each}{:else}<span class={tokenClass(tok.type)}>{tok.text}</span
								>{/if}{/each}</div>{/each}{:else}{#each lines as line, lineIdx (lineIdx)}<div
						class="min-h-[22px] text-[var(--text-primary)]">{line}</div>{/each}{/if}</pre>

		<!-- Interactive transparent textarea -->
		<textarea
			bind:this={textareaEl}
			{id}
			bind:value
			{readonly}
			spellcheck="false"
			aria-label={ariaLabel}
			onscroll={handleScroll}
			onclick={syncCursor}
			onkeyup={syncCursor}
			oninput={syncCursor}
			onselect={syncCursor}
			onfocus={() => {
				focused = true;
				syncCursor();
			}}
			onblur={() => {
				focused = false;
			}}
			class="absolute inset-0 h-full w-full resize-none overflow-x-hidden overflow-y-auto bg-transparent p-[14px] font-mono text-[13px] leading-[22px] text-transparent caret-[var(--text-primary)] outline-none selection:bg-sky-500/25"
			style="tab-size: 2; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; scrollbar-gutter: stable;"
		></textarea>
	</div>
</div>
