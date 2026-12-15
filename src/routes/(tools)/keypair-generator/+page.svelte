<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import {
		generateKeypair,
		type GeneratedKeypair,
		type KeypairAlg
	} from '#lib/tools/keypair-generator/engine';
	import { downloadTextFile } from '#lib/utils/file';
	import { AlertCircle, Download, RefreshCw } from '@lucide/svelte';

	const tool = getToolBySlug('keypair-generator')!;

	let alg = $state('ES256');
	let format = $state('pem');
	let keypair = $state<GeneratedKeypair | null>(null);
	let errorMsg = $state('');
	let generating = $state(false);

	async function runGenerate() {
		generating = true;
		errorMsg = '';
		const res = await generateKeypair(alg as KeypairAlg);
		generating = false;
		if (res.ok) keypair = res.value;
		else errorMsg = res.error;
	}

	$effect(() => {
		void alg;
		void runGenerate();
	});

	const publicText = $derived(
		!keypair
			? ''
			: format === 'pem'
				? keypair.publicPem
				: format === 'jwk'
					? keypair.publicJwk
					: keypair.jwks
	);
	const privateText = $derived(
		!keypair ? '' : format === 'pem' ? keypair.privatePem : keypair.privateJwk
	);
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<UiSelect
				bind:value={alg}
				ariaLabel="Keypair algorithm"
				options={[
					{ value: 'ES256', label: 'ECDSA P-256 (ES256)' },
					{ value: 'ES384', label: 'ECDSA P-384 (ES384)' },
					{ value: 'RS256', label: 'RSA-2048 (RS256)' },
					{ value: 'RS512', label: 'RSA-4096 (RS512)' },
					{ value: 'Ed25519', label: 'Ed25519 (EdDSA)' }
				]}
			/>
			<UiTabs
				bind:value={format}
				items={[
					{ value: 'pem', label: 'PEM' },
					{ value: 'jwk', label: 'JWK' },
					{ value: 'jwks', label: 'JWKS' }
				]}
			/>
		</div>

		<button type="button" disabled={generating} onclick={runGenerate} class="wb-btn wb-btn-primary">
			<RefreshCw class="h-3.5 w-3.5 {generating ? 'animate-spin' : ''}" />
			<span>{generating ? 'Generating...' : 'Regenerate Keypair'}</span>
		</button>
	</div>

	{#if errorMsg}
		<div
			class="mb-4 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-500"
		>
			<AlertCircle class="h-3.5 w-3.5" />
			<span>{errorMsg}</span>
		</div>
	{/if}

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard
			title={format === 'jwks' ? 'Public JWKS' : 'Public Key'}
			label={format.toUpperCase()}
		>
			{#snippet actions()}
				<button
					type="button"
					disabled={!publicText}
					onclick={() =>
						downloadTextFile(
							publicText,
							format === 'pem' ? 'public.pem' : `${format}.json`,
							'text/plain'
						)}
					class="wb-icon-btn h-7 w-7"
					aria-label="Download public key"
				>
					<Download class="h-3.5 w-3.5" />
				</button>
				<CopyButton text={publicText} variant="ghost" />
			{/snippet}
			<textarea
				readonly
				value={publicText}
				spellcheck="false"
				aria-label="Public Key"
				class="code-editor min-h-[360px] w-full flex-1 resize-none bg-transparent p-3.5 text-xs outline-none"
			></textarea>
			{#snippet footer()}
				<span class="font-mono text-[11px] text-[var(--text-muted)]">
					{keypair ? `kid: ${keypair.kid}` : 'Ready'}
				</span>
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard
			title={format === 'jwks' ? 'Private JWK' : 'Private Key'}
			label={format === 'pem' ? 'PKCS#8 PEM' : 'JWK'}
		>
			{#snippet actions()}
				<button
					type="button"
					disabled={!privateText}
					onclick={() =>
						downloadTextFile(
							privateText,
							format === 'pem' ? 'private.pem' : 'private.jwk.json',
							'text/plain'
						)}
					class="wb-icon-btn h-7 w-7"
					aria-label="Download private key"
				>
					<Download class="h-3.5 w-3.5" />
				</button>
				<CopyButton text={privateText} variant="ghost" />
			{/snippet}
			<textarea
				readonly
				value={privateText}
				spellcheck="false"
				aria-label="Private Key"
				class="code-editor min-h-[360px] w-full flex-1 resize-none bg-transparent p-3.5 text-xs outline-none"
			></textarea>
			{#snippet footer()}
				<span class="text-[var(--text-muted)]">
					Generated locally via Web Crypto CSPRNG — never saved or transmitted
				</span>
			{/snippet}
		</WorkbenchCard>
	</div>
</ToolPageShell>
