<script lang="ts">
	interface Props {
		code: string;
	}

	let { code }: Props = $props();

	interface Token {
		type: 'key' | 'string' | 'number' | 'boolean' | 'null' | 'punct';
		text: string;
	}

	const TOKEN_RE =
		/("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g;

	const tokens = $derived.by((): Token[] => {
		if (!code) return [];
		const out: Token[] = [];
		let last = 0;
		for (const m of code.matchAll(TOKEN_RE)) {
			const idx = m.index ?? 0;
			if (idx > last) {
				out.push({ type: 'punct', text: code.slice(last, idx) });
			}
			const raw = m[0];
			if (raw.startsWith('"')) {
				if (raw.endsWith(':')) {
					out.push({ type: 'key', text: raw.slice(0, -1) });
					out.push({ type: 'punct', text: ':' });
				} else {
					out.push({ type: 'string', text: raw });
				}
			} else if (raw === 'true' || raw === 'false') {
				out.push({ type: 'boolean', text: raw });
			} else if (raw === 'null') {
				out.push({ type: 'null', text: raw });
			} else {
				out.push({ type: 'number', text: raw });
			}
			last = idx + raw.length;
		}
		if (last < code.length) {
			out.push({ type: 'punct', text: code.slice(last) });
		}
		return out;
	});
</script>

<pre
	class="code-editor overflow-auto whitespace-pre text-[var(--text-primary)]">{#each tokens as tok, i (i)}{#if tok.type === 'key'}<span
				class="text-[var(--text-primary)] underline decoration-neutral-600 decoration-dotted underline-offset-4"
				>{tok.text}</span
			>{:else if tok.type === 'string'}<span class="text-emerald-600 dark:text-emerald-400"
				>{tok.text}</span
			>{:else if tok.type === 'number'}<span class="text-sky-600 dark:text-sky-400">{tok.text}</span
			>{:else if tok.type === 'boolean'}<span class="text-amber-600 dark:text-amber-400"
				>{tok.text}</span
			>{:else if tok.type === 'null'}<span class="text-neutral-500">{tok.text}</span>{:else}<span
				class="text-[var(--text-secondary)]">{tok.text}</span
			>{/if}{/each}</pre>
