<script lang="ts">
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import {
		formatEpochTooltip,
		getJwtFieldTooltip,
		isJwtTimeClaimKey
	} from '#lib/tools/jwt-decoder/engine';

	interface Props {
		code: string;
		jwtTooltips?: boolean;
	}

	let { code, jwtTooltips = false }: Props = $props();

	interface Token {
		type: 'key' | 'string' | 'number' | 'boolean' | 'null' | 'punct';
		text: string;
		tooltip?: string;
	}

	const TOKEN_RE =
		/("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g;

	const tokens = $derived.by((): Token[] => {
		if (!code) return [];
		const out: Token[] = [];
		let last = 0;
		let currentKey = '';

		for (const m of code.matchAll(TOKEN_RE)) {
			const idx = m.index ?? 0;
			if (idx > last) {
				const pText = code.slice(last, idx);
				if (pText.includes(',') || pText.includes('}')) currentKey = '';
				out.push({ type: 'punct', text: pText });
			}
			const raw = m[0];
			if (raw.startsWith('"')) {
				if (raw.endsWith(':')) {
					const keyText = raw.slice(0, -1);
					currentKey = keyText.slice(1, -1);
					out.push({
						type: 'key',
						text: keyText,
						tooltip: jwtTooltips ? getJwtFieldTooltip(currentKey) : undefined
					});
					out.push({ type: 'punct', text: ':' });
				} else {
					out.push({ type: 'string', text: raw });
				}
			} else if (raw === 'true' || raw === 'false') {
				out.push({ type: 'boolean', text: raw });
			} else if (raw === 'null') {
				out.push({ type: 'null', text: raw });
			} else {
				const tooltip =
					jwtTooltips && isJwtTimeClaimKey(currentKey)
						? formatEpochTooltip(Number(raw))
						: undefined;
				out.push({ type: 'number', text: raw, tooltip });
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
	class="code-editor overflow-auto whitespace-pre text-[var(--text-primary)]">{#each tokens as tok, i (i)}{#if tok.type === 'key'}{#if tok.tooltip}<UiTooltip
					text={tok.tooltip}
					><span
						class="cursor-help text-[var(--text-primary)] underline decoration-neutral-500 decoration-dotted underline-offset-4"
						>{tok.text}</span
					></UiTooltip
				>{:else}<span
					class="text-[var(--text-primary)] underline decoration-neutral-600 decoration-dotted underline-offset-4"
					>{tok.text}</span
				>{/if}{:else if tok.type === 'string'}<span class="text-emerald-600 dark:text-emerald-400"
				>{tok.text}</span
			>{:else if tok.type === 'number'}{#if tok.tooltip}<UiTooltip text={tok.tooltip}
					><span
						class="cursor-help text-sky-600 underline decoration-sky-500/70 decoration-dotted underline-offset-4 dark:text-sky-400"
						>{tok.text}</span
					></UiTooltip
				>{:else}<span class="text-sky-600 dark:text-sky-400">{tok.text}</span
				>{/if}{:else if tok.type === 'boolean'}<span class="text-amber-600 dark:text-amber-400"
				>{tok.text}</span
			>{:else if tok.type === 'null'}<span class="text-neutral-500">{tok.text}</span>{:else}<span
				class="text-[var(--text-secondary)]">{tok.text}</span
			>{/if}{/each}</pre>
