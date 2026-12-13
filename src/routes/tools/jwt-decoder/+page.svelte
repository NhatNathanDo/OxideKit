<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import JsonHighlight from '#lib/components/shared/JsonHighlight.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import {
		decodeJwt,
		encodeJwtHmac,
		verifyJwtHmac,
		type JwtHmacAlg
	} from '#lib/tools/jwt-decoder/engine';
	import { AlertCircle, Check, FileCode2, Terminal, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('jwt-decoder')!;

	let mode = $state('decode');

	// Decode & Verify
	let token = $state(
		'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0.demo_signature_not_verified'
	);
	let verifySecret = $state('');
	let verifyState = $state<'unverified' | 'verified' | 'invalid' | 'unsupported'>('unverified');

	// Encode & Sign
	let encodeAlg = $state('HS256');
	let encodeHeader = $state('{\n  "alg": "HS256",\n  "typ": "JWT"\n}');
	let encodePayload = $state(
		JSON.stringify(
			{
				sub: '1234567890',
				name: 'John Doe',
				admin: true,
				iat: Math.floor(Date.now() / 1000),
				exp: Math.floor(Date.now() / 1000) + 3600
			},
			null,
			2
		)
	);
	let encodeSecret = $state('devspace-local-test-secret');
	let encodedToken = $state('');
	let encodeError = $state('');

	const SAMPLE_JWT =
		'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0.demo_signature_not_verified';

	const decoded = $derived(token.trim() ? decodeJwt(token) : null);
	const headerText = $derived(decoded?.ok ? JSON.stringify(decoded.value.header, null, 2) : '');
	const payloadText = $derived(decoded?.ok ? JSON.stringify(decoded.value.payload, null, 2) : '');

	$effect(() => {
		const t = token;
		const s = verifySecret;
		let cancelled = false;
		if (!t.trim() || !s) {
			verifyState = 'unverified';
			return;
		}
		void verifyJwtHmac(t, s).then((res) => {
			if (!cancelled) verifyState = res.status;
		});
		return () => {
			cancelled = true;
		};
	});

	$effect(() => {
		if (mode !== 'encode') return;
		const h = encodeHeader;
		const p = encodePayload;
		const s = encodeSecret;
		const a = encodeAlg as JwtHmacAlg;
		let cancelled = false;

		void encodeJwtHmac(h, p, s, a).then((res) => {
			if (cancelled) return;
			if (res.ok) {
				encodedToken = res.value;
				encodeError = '';
			} else {
				encodedToken = '';
				encodeError = res.error;
			}
		});
		return () => {
			cancelled = true;
		};
	});
</script>

<ToolPageShell {tool}>
	<!-- Top Mode Switcher + Actions -->
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<UiTabs
				bind:value={mode}
				items={[
					{ value: 'decode', label: 'JWT Decoder' },
					{ value: 'encode', label: 'JWT Encoder' }
				]}
			/>
			{#if mode === 'encode'}
				<UiSelect
					bind:value={encodeAlg}
					ariaLabel="Algorithm"
					minWidth="min-w-[96px]"
					options={[
						{ value: 'HS256', label: 'HS256' },
						{ value: 'HS384', label: 'HS384' },
						{ value: 'HS512', label: 'HS512' }
					]}
				/>
			{/if}
		</div>

		<div class="flex items-center gap-1.5">
			{#if mode === 'decode'}
				<button type="button" onclick={() => (token = SAMPLE_JWT)} class="wb-btn">
					<FileCode2 class="h-3.5 w-3.5" /><span>Example</span>
				</button>
				<UiTooltip text="Clear">
					<button
						type="button"
						disabled={!token}
						aria-label="Clear"
						onclick={() => {
							token = '';
							verifySecret = '';
						}}
						class="wb-icon-btn"
					>
						<Trash2 class="h-3.5 w-3.5" />
					</button>
				</UiTooltip>
			{:else}
				<button
					type="button"
					disabled={!encodedToken}
					onclick={() => {
						token = encodedToken;
						verifySecret = encodeSecret;
						mode = 'decode';
					}}
					class="wb-btn"
				>
					Open in Decoder
				</button>
				<CopyButton text={encodedToken} label="Copy JWT" variant="primary" />
			{/if}
		</div>
	</div>

	{#if mode === 'decode'}
		<div class="grid flex-1 gap-5 lg:grid-cols-2">
			<!-- Left Column: Encoded Token Card (jwt.io recessed well style) -->
			<div class="flex flex-col gap-2">
				<div class="text-xs font-semibold text-[var(--text-primary)]">Encoded Token</div>
				<div class="wb-panel flex flex-1 flex-col rounded-xl p-2.5">
					<div class="mb-2 flex items-center justify-between px-1.5">
						<span class="flex items-center gap-1.5 font-mono text-xs text-[var(--text-secondary)]">
							<Terminal class="h-3.5 w-3.5 text-[var(--text-muted)]" />
							<span>JSON Web Token (JWT)</span>
						</span>
						<CopyButton text={token} variant="ghost" />
					</div>

					<div class="wb-well flex flex-1 flex-col rounded-lg">
						<textarea
							id="jwt-in"
							bind:value={token}
							spellcheck="false"
							aria-label="Encoded JWT"
							placeholder="Paste a JWT to decode and inspect..."
							class="code-editor min-h-[240px] w-full flex-1 resize-none bg-transparent p-3.5 break-all outline-none placeholder:text-[var(--text-muted)]"
						></textarea>

						{#if decoded?.ok}
							<div
								class="code-editor border-t border-[var(--border-hairline)] px-3.5 py-2.5 text-xs break-all"
							>
								<span class="text-rose-500 dark:text-rose-400">
									{decoded.value.rawParts[0]}
								</span><span class="text-[var(--text-muted)]">.</span><span
									class="text-fuchsia-500 dark:text-fuchsia-400"
								>
									{decoded.value.rawParts[1]}
								</span><span class="text-[var(--text-muted)]">.</span><span
									class="text-sky-500 dark:text-sky-400"
								>
									{decoded.value.rawParts[2]}
								</span>
							</div>
						{/if}
					</div>

					<!-- jwt.io-style bottom check indicators -->
					<div class="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 px-1.5 text-xs">
						{#if decoded?.ok}
							<span class="inline-flex items-center gap-1 text-emerald-500">
								<Check class="h-3.5 w-3.5" /> Valid JWT
							</span>
						{:else if decoded && !decoded.ok}
							<span class="inline-flex items-center gap-1 text-rose-500">
								<AlertCircle class="h-3.5 w-3.5" />
								{decoded.error}
							</span>
						{/if}

						{#if verifyState === 'verified'}
							<span class="inline-flex items-center gap-1 text-emerald-500">
								<Check class="h-3.5 w-3.5" /> Signature Verified
							</span>
						{:else if verifyState === 'invalid'}
							<span class="inline-flex items-center gap-1 text-rose-500">
								<AlertCircle class="h-3.5 w-3.5" /> Invalid Signature
							</span>
						{:else if decoded?.ok}
							<span class="text-[var(--text-muted)]">Signature unverified</span>
						{/if}
					</div>
				</div>
			</div>

			<!-- Right Column: Stacked Decoded Header + Payload + Signature Verification -->
			<div class="flex flex-col gap-4">
				<!-- Decoded Header -->
				<div class="flex flex-col gap-2">
					<div class="text-xs font-semibold text-[var(--text-primary)]">Decoded Header</div>
					<div class="wb-panel rounded-xl p-2.5">
						<div class="mb-2 flex items-center justify-between px-1.5">
							<span class="font-mono text-[11px] font-medium text-[var(--text-secondary)]">
								JSON
							</span>
							<CopyButton text={headerText} variant="ghost" />
						</div>
						<div class="wb-well min-h-[96px] rounded-lg p-3.5">
							{#if headerText}
								<JsonHighlight code={headerText} />
							{:else}
								<span class="code-editor text-xs text-[var(--text-muted)]">—</span>
							{/if}
						</div>
					</div>
				</div>

				<!-- Decoded Payload -->
				<div class="flex flex-col gap-2">
					<div class="text-xs font-semibold text-[var(--text-primary)]">Decoded Payload</div>
					<div class="wb-panel rounded-xl p-2.5">
						<div class="mb-2 flex items-center justify-between px-1.5">
							<span class="font-mono text-[11px] font-medium text-[var(--text-secondary)]">
								JSON
							</span>
							<CopyButton text={payloadText} variant="ghost" />
						</div>
						<div class="wb-well min-h-[140px] rounded-lg p-3.5">
							{#if payloadText}
								<JsonHighlight code={payloadText} />
							{:else}
								<span class="code-editor text-xs text-[var(--text-muted)]">—</span>
							{/if}
						</div>
						{#if decoded?.ok && (decoded.value.claims.exp || decoded.value.claims.iat || decoded.value.claims.nbf)}
							<div
								class="mt-2 flex flex-wrap gap-x-4 gap-y-1 px-1.5 font-mono text-[11px] text-[var(--text-secondary)]"
							>
								{#if decoded.value.claims.exp}
									<span>
										exp: {decoded.value.claims.exp.isoUtc}
										<span
											class={decoded.value.claims.exp.status === 'expired'
												? 'text-rose-500'
												: 'text-emerald-500'}
										>
											({decoded.value.claims.exp.status})
										</span>
									</span>
								{/if}
								{#if decoded.value.claims.iat}
									<span>iat: {decoded.value.claims.iat.isoUtc}</span>
								{/if}
							</div>
						{/if}
					</div>
				</div>

				<!-- JWT Signature Verification (Optional) -->
				<div class="flex flex-col gap-2">
					<div class="flex items-baseline justify-between">
						<span class="text-xs font-semibold text-[var(--text-primary)]">
							JWT Signature Verification <span class="font-normal text-[var(--text-muted)]">
								(Optional)
							</span>
						</span>
					</div>
					<div class="wb-panel rounded-xl p-2.5">
						<div class="mb-2 flex items-center justify-between px-1.5">
							<span
								class="flex items-center gap-1.5 font-mono text-xs text-[var(--text-secondary)]"
							>
								<Terminal class="h-3.5 w-3.5 text-[var(--text-muted)]" />
								<span>HMAC Secret (HS256 / HS384 / HS512)</span>
							</span>
						</div>
						<input
							bind:value={verifySecret}
							type="text"
							aria-label="HMAC Secret"
							placeholder="Enter test secret to verify signature locally..."
							class="wb-input code-editor h-9 w-full rounded-lg px-3 text-xs"
						/>
					</div>
				</div>
			</div>
		</div>
	{:else}
		<!-- JWT Encoder Mode -->
		<div class="grid flex-1 gap-5 lg:grid-cols-2">
			<div class="flex flex-col gap-4">
				<div class="flex flex-col gap-2">
					<div class="text-xs font-semibold text-[var(--text-primary)]">Header</div>
					<div class="wb-panel rounded-xl p-2.5">
						<div class="wb-well rounded-lg">
							<textarea
								bind:value={encodeHeader}
								spellcheck="false"
								aria-label="Header JSON"
								class="code-editor h-28 w-full resize-none bg-transparent p-3.5 outline-none"
							></textarea>
						</div>
					</div>
				</div>

				<div class="flex flex-1 flex-col gap-2">
					<div class="text-xs font-semibold text-[var(--text-primary)]">Payload</div>
					<div class="wb-panel flex flex-1 flex-col rounded-xl p-2.5">
						<div class="wb-well flex flex-1 rounded-lg">
							<textarea
								bind:value={encodePayload}
								spellcheck="false"
								aria-label="Payload JSON"
								class="code-editor min-h-[200px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none"
							></textarea>
						</div>
					</div>
				</div>
			</div>

			<div class="flex flex-col gap-4">
				<div class="flex flex-col gap-2">
					<div class="text-xs font-semibold text-[var(--text-primary)]">
						Signing Secret ({encodeAlg})
					</div>
					<div class="wb-panel rounded-xl p-2.5">
						<input
							bind:value={encodeSecret}
							type="text"
							aria-label="Signing secret"
							placeholder="Enter test secret..."
							class="wb-input code-editor h-9 w-full rounded-lg px-3 text-xs"
						/>
					</div>
				</div>

				<div class="flex flex-1 flex-col gap-2">
					<div class="text-xs font-semibold text-[var(--text-primary)]">Encoded JWT</div>
					<div class="wb-panel flex flex-1 flex-col rounded-xl p-2.5">
						<div class="mb-2 flex items-center justify-between px-1.5">
							<span class="font-mono text-xs text-[var(--text-secondary)]">Signed Token</span>
							<CopyButton text={encodedToken} variant="ghost" />
						</div>
						<div class="wb-well flex flex-1 rounded-lg p-3.5">
							{#if encodeError}
								<span class="code-editor text-xs text-rose-500">{encodeError}</span>
							{:else}
								<div class="code-editor text-xs break-all select-all">{encodedToken}</div>
							{/if}
						</div>
					</div>
				</div>
			</div>
		</div>
	{/if}
</ToolPageShell>
