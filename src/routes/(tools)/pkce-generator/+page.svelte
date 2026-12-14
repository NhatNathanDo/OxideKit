<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import {
		derivePkceChallenge,
		generateCodeVerifier,
		type PkcePair
	} from '#lib/tools/pkce-generator/engine';
	import { RefreshCw } from '@lucide/svelte';

	const tool = getToolBySlug('pkce-generator')!;

	// Never persisted to storage
	let length = $state('64');
	let verifier = $state('');
	let pair = $state<PkcePair | null>(null);
	let error = $state('');

	function regenerate() {
		verifier = generateCodeVerifier(Number(length));
	}

	$effect(() => {
		void length;
		regenerate();
	});

	$effect(() => {
		const v = verifier;
		if (!v.trim()) {
			pair = null;
			error = '';
			return;
		}
		let cancelled = false;
		void derivePkceChallenge(v).then((res) => {
			if (cancelled) return;
			if (res.ok) {
				pair = res.value;
				error = '';
			} else {
				pair = null;
				error = res.error;
			}
		});
		return () => {
			cancelled = true;
		};
	});

	const authQuery = $derived(
		pair ? `code_challenge=${pair.challengeS256}&code_challenge_method=S256` : ''
	);
</script>

<ToolPageShell {tool}>
	<div class="mb-5 flex flex-wrap items-center justify-between gap-2">
		<div class="flex items-center gap-2">
			<UiSelect
				bind:value={length}
				ariaLabel="Verifier length"
				options={[
					{ value: '43', label: '43 chars (min)' },
					{ value: '64', label: '64 chars (recommended)' },
					{ value: '96', label: '96 chars' },
					{ value: '128', label: '128 chars (max)' }
				]}
			/>
			<button type="button" onclick={regenerate} class="wb-btn wb-btn-primary">
				<RefreshCw class="h-3.5 w-3.5" /><span>Regenerate</span>
			</button>
		</div>
		<span class="text-xs text-[var(--text-muted)]">
			RFC 7636 · Web Crypto SHA-256 · Never cached
		</span>
	</div>

	<div class="space-y-4">
		<WorkbenchCard title="code_verifier" label="{verifier.length} CHARS" showIcon>
			{#snippet actions()}
				<CopyButton text={verifier} variant="ghost" />
			{/snippet}
			<input
				bind:value={verifier}
				type="text"
				spellcheck="false"
				aria-label="PKCE code_verifier"
				class="code-editor h-11 w-full bg-transparent px-4 text-xs text-[var(--text-primary)] outline-none"
			/>
			{#snippet footer()}
				{#if error}
					<span class="text-rose-500">{error}</span>
				{:else}
					<span class="text-[var(--text-muted)]">
						Keep secret on client; send during /token exchange
					</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		{#if pair}
			<WorkbenchCard title="code_challenge (S256)" label="BASE64URL(SHA-256)">
				{#snippet actions()}
					<CopyButton text={pair?.challengeS256 ?? ''} variant="ghost" />
				{/snippet}
				<div class="code-editor p-4 text-xs break-all text-[var(--text-primary)]">
					{pair.challengeS256}
				</div>
			</WorkbenchCard>

			<WorkbenchCard title="Authorize Query Params" label="OAUTH2">
				{#snippet actions()}
					<CopyButton text={authQuery} variant="ghost" />
				{/snippet}
				<div class="code-editor p-4 text-xs break-all text-[var(--text-secondary)]">
					{authQuery}
				</div>
			</WorkbenchCard>
		{/if}
	</div>
</ToolPageShell>
