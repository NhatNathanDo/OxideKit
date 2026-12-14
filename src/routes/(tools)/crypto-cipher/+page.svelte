<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import {
		decryptAesGcm,
		encryptAesGcm,
		signHmac,
		type HmacAlg
	} from '#lib/tools/crypto-cipher/engine';
	import { Lock, Unlock } from '@lucide/svelte';

	const tool = getToolBySlug('crypto-cipher')!;

	// Never cached in sessionStorage — cryptographic inputs stay in memory only
	let tab = $state<'aes' | 'hmac'>('aes');
	let aesMode = $state<'encrypt' | 'decrypt'>('encrypt');
	let aesInput = $state('');
	let passphrase = $state('');
	let aesOutput = $state('');
	let aesError = $state('');
	let busy = $state(false);

	let hmacMessage = $state('{"event":"invoice.paid","amount":4900}');
	let hmacSecret = $state('');
	let hmacAlg = $state<HmacAlg>('SHA-256');
	let hmacHex = $state('');
	let hmacB64 = $state('');
	let hmacError = $state('');

	async function runAes() {
		busy = true;
		aesError = '';
		const res =
			aesMode === 'encrypt'
				? await encryptAesGcm(aesInput, passphrase)
				: await decryptAesGcm(aesInput, passphrase);
		busy = false;
		if (res.ok) {
			aesOutput = res.value;
		} else {
			aesOutput = '';
			aesError = res.error;
		}
	}

	$effect(() => {
		if (tab !== 'hmac') return;
		const msg = hmacMessage;
		const sec = hmacSecret;
		const alg = hmacAlg;
		if (!sec) {
			hmacHex = '';
			hmacB64 = '';
			hmacError = '';
			return;
		}
		let cancelled = false;
		void signHmac(msg, sec, alg).then((res) => {
			if (cancelled) return;
			if (res.ok) {
				hmacHex = res.value.hex;
				hmacB64 = res.value.base64;
				hmacError = '';
			} else {
				hmacHex = '';
				hmacB64 = '';
				hmacError = res.error;
			}
		});
		return () => {
			cancelled = true;
		};
	});
</script>

<ToolPageShell {tool}>
	<div class="mb-5 flex flex-wrap items-center justify-between gap-2">
		<UiTabs
			bind:value={tab}
			items={[
				{ value: 'aes', label: 'AES-256-GCM' },
				{ value: 'hmac', label: 'HMAC Signer' }
			]}
		/>
		<span class="text-xs text-[var(--text-muted)]">
			Web Crypto API · Secrets stay in RAM only (never cached)
		</span>
	</div>

	{#if tab === 'aes'}
		<div class="mb-4 flex flex-wrap items-center gap-2">
			<UiTabs
				bind:value={aesMode}
				items={[
					{ value: 'encrypt', label: 'Encrypt' },
					{ value: 'decrypt', label: 'Decrypt' }
				]}
			/>
			<input
				bind:value={passphrase}
				type="password"
				autocomplete="off"
				aria-label="Passphrase"
				placeholder="Passphrase (PBKDF2-SHA256, 100k iter)"
				class="wb-input h-8 min-w-[260px] flex-1 rounded-lg px-3 text-xs"
			/>
			<button
				type="button"
				onclick={runAes}
				disabled={busy || !aesInput || !passphrase}
				class="wb-btn wb-btn-primary"
			>
				{#if aesMode === 'encrypt'}
					<Lock class="h-3.5 w-3.5" /><span>Encrypt</span>
				{:else}
					<Unlock class="h-3.5 w-3.5" /><span>Decrypt</span>
				{/if}
			</button>
		</div>

		<div class="grid gap-5 lg:grid-cols-2">
			<WorkbenchCard
				title={aesMode === 'encrypt' ? 'Plaintext' : 'Ciphertext (v1.salt.iv.data)'}
				label="INPUT"
				showIcon
			>
				<textarea
					bind:value={aesInput}
					spellcheck="false"
					aria-label="AES input"
					placeholder={aesMode === 'encrypt'
						? 'Enter text to encrypt...'
						: 'Paste v1.<salt>.<iv>.<ciphertext> payload...'}
					class="code-editor min-h-[300px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
				></textarea>
				{#snippet footer()}
					{#if aesError}
						<span class="text-rose-500">{aesError}</span>
					{:else}
						<span class="text-[var(--text-muted)]">Random 128-bit salt + 96-bit IV per run</span>
					{/if}
				{/snippet}
			</WorkbenchCard>

			<WorkbenchCard
				title={aesMode === 'encrypt' ? 'Encrypted Payload' : 'Decrypted Plaintext'}
				label="OUTPUT"
			>
				{#snippet actions()}
					<CopyButton text={aesOutput} variant="ghost" />
				{/snippet}
				<textarea
					readonly
					value={aesOutput}
					aria-label="AES output"
					class="code-editor min-h-[300px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none"
				></textarea>
			</WorkbenchCard>
		</div>
	{:else}
		<div class="mb-4 flex flex-wrap items-center gap-2">
			<UiSelect
				bind:value={hmacAlg}
				ariaLabel="HMAC hash algorithm"
				options={[
					{ value: 'SHA-256', label: 'HMAC-SHA256' },
					{ value: 'SHA-384', label: 'HMAC-SHA384' },
					{ value: 'SHA-512', label: 'HMAC-SHA512' }
				]}
			/>
			<input
				bind:value={hmacSecret}
				type="password"
				autocomplete="off"
				aria-label="HMAC secret key"
				placeholder="Enter webhook secret key..."
				class="wb-input h-8 min-w-[260px] flex-1 rounded-lg px-3 text-xs"
			/>
		</div>

		<div class="grid gap-5 lg:grid-cols-2">
			<WorkbenchCard title="Message / Webhook Payload" label="PAYLOAD" showIcon>
				<textarea
					bind:value={hmacMessage}
					spellcheck="false"
					aria-label="HMAC payload"
					class="code-editor min-h-[280px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none"
				></textarea>
			</WorkbenchCard>

			<WorkbenchCard title="Computed Signature" label={hmacAlg}>
				<div class="space-y-3 p-4 text-xs">
					{#if hmacError}
						<p class="text-rose-500">{hmacError}</p>
					{:else if hmacHex}
						<div>
							<div class="mb-1 flex items-center justify-between text-[var(--text-muted)]">
								<span>Hexadecimal</span>
								<CopyButton text={hmacHex} variant="ghost" />
							</div>
							<div class="wb-well rounded-lg p-3 font-mono break-all text-[var(--text-primary)]">
								{hmacHex}
							</div>
						</div>
						<div>
							<div class="mb-1 flex items-center justify-between text-[var(--text-muted)]">
								<span>Base64</span>
								<CopyButton text={hmacB64} variant="ghost" />
							</div>
							<div class="wb-well rounded-lg p-3 font-mono break-all text-[var(--text-primary)]">
								{hmacB64}
							</div>
						</div>
					{:else}
						<p class="text-[var(--text-muted)]">Enter a secret key above to compute the HMAC.</p>
					{/if}
				</div>
			</WorkbenchCard>
		</div>
	{/if}
</ToolPageShell>
