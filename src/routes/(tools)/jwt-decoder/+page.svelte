<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import JsonHighlight from '#lib/components/shared/JsonHighlight.svelte';
	import JsonCodeEditor from '#lib/components/tools/JsonCodeEditor.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import UiSwitch from '#lib/components/ui/UiSwitch.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import {
		decodeJwt,
		encodeJwtHmac,
		generateExampleJwt,
		getJwtClaimsBreakdown,
		getJwtHeaderClaimsBreakdown,
		isAsymmetricJwtAlg,
		verifyJwtSignature,
		type JwtExampleAlg,
		type JwtHmacAlg,
		type JwtVerificationResult
	} from '#lib/tools/jwt-decoder/engine';
	import { AlertCircle, Check, Terminal, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('jwt-decoder')!;

	let mode = $state('decode');
	let headerView = $state('json');
	let payloadView = $state('json');
	let autoFocus = $state(true);

	// Decode & Verify
	let token = $state(
		'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0.demo_signature_not_verified'
	);
	let exampleAlg = $state('');
	let exampleError = $state('');
	let verifySecret = $state('');
	let secretEncoding = $state('utf-8');
	let publicKeyFormat = $state('jwk');
	let verifyPublicKey = $state('');
	let verifyResult = $state<JwtVerificationResult>({ status: 'empty' });

	let jwtTextareaEl: HTMLTextAreaElement | undefined = $state();
	let jwtPreEl: HTMLPreElement | undefined = $state();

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
	let encodeSecret = $state('oxidekit-local-test-secret');
	let encodedToken = $state('');
	let encodeError = $state('');

	const EXAMPLE_ALG_OPTIONS = [
		{ value: '', label: 'Select signing algorithm' },
		{ value: 'none', label: 'none' },
		{ value: 'HS256', label: 'HS256' },
		{ value: 'HS384', label: 'HS384' },
		{ value: 'HS512', label: 'HS512' },
		{ value: 'RS256', label: 'RS256' },
		{ value: 'RS384', label: 'RS384' },
		{ value: 'RS512', label: 'RS512' },
		{ value: 'ES256', label: 'ES256' },
		{ value: 'ES384', label: 'ES384' },
		{ value: 'ES512', label: 'ES512' },
		{ value: 'PS256', label: 'PS256' },
		{ value: 'PS384', label: 'PS384' },
		{ value: 'PS512', label: 'PS512' },
		{ value: 'Ed25519', label: 'Ed25519' }
	];

	const decoded = $derived(token.trim() ? decodeJwt(token) : null);
	const headerText = $derived(decoded?.ok ? JSON.stringify(decoded.value.header, null, 2) : '');
	const payloadText = $derived(decoded?.ok ? JSON.stringify(decoded.value.payload, null, 2) : '');
	const headerClaimsList = $derived(
		decoded?.ok ? getJwtHeaderClaimsBreakdown(decoded.value.header) : []
	);
	const claimsList = $derived(decoded?.ok ? getJwtClaimsBreakdown(decoded.value.payload) : []);
	const tokenAlg = $derived(
		decoded?.ok && typeof decoded.value.header.alg === 'string' ? decoded.value.header.alg : 'HS256'
	);
	const isAsymmetric = $derived(isAsymmetricJwtAlg(tokenAlg));
	const jwksHintUrl = $derived.by(() => {
		if (!decoded?.ok) return '';
		const iss = decoded.value.payload.iss;
		if (typeof iss !== 'string' || !iss.startsWith('https://')) return '';
		return `${iss.replace(/\/+$/, '')}/.well-known/jwks.json`;
	});

	// Split raw token into colored segments right inside the input box
	const coloredSegments = $derived.by(() => {
		const raw = token;
		if (!raw) return null;
		const bearerMatch = raw.match(/^(\s*Bearer\s+)/i);
		const prefix = bearerMatch ? bearerMatch[1] : '';
		const rest = prefix ? raw.slice(prefix.length) : raw;
		const parts = rest.split('.');
		return { prefix, parts };
	});

	function syncJwtScroll() {
		if (jwtTextareaEl && jwtPreEl) {
			jwtPreEl.scrollTop = jwtTextareaEl.scrollTop;
		}
	}

	function focusJwtInput() {
		if (autoFocus && jwtTextareaEl) {
			jwtTextareaEl.focus();
		}
	}

	$effect(() => {
		if (mode === 'decode' && autoFocus && jwtTextareaEl) {
			jwtTextareaEl.focus();
		}
	});

	$effect(() => {
		const alg = exampleAlg;
		if (!alg) return;
		const fmt = publicKeyFormat as 'jwk' | 'jwks' | 'pem';
		exampleAlg = '';
		exampleError = '';

		void generateExampleJwt(alg as JwtExampleAlg, fmt).then((res) => {
			if (!res.ok) {
				exampleError = res.error;
				return;
			}
			token = res.value.token;
			if (res.value.secret !== undefined) {
				verifySecret = res.value.secret;
				secretEncoding = 'utf-8';
			}
			if (res.value.publicKey !== undefined) {
				verifyPublicKey = res.value.publicKey;
			}
			focusJwtInput();
		});
	});

	$effect(() => {
		const t = token;
		const asym = isAsymmetric;
		const sec = verifySecret;
		const secEnc = secretEncoding as 'utf-8' | 'base64url';
		const pkFmt = publicKeyFormat as 'jwk' | 'jwks' | 'pem';
		const pk = verifyPublicKey;

		let cancelled = false;
		if (!t.trim()) {
			verifyResult = { status: 'empty' };
			return;
		}

		const keyInput = asym
			? { format: pkFmt, key: pk }
			: { format: 'secret' as const, key: sec, encoding: secEnc };

		void verifyJwtSignature(t, keyInput).then((res) => {
			if (!cancelled) verifyResult = res;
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
			{:else}
				<UiSwitch bind:checked={autoFocus} label="Enable auto-focus" />
			{/if}
		</div>

		<div class="flex flex-wrap items-center gap-2">
			{#if mode === 'decode'}
				<div class="flex items-center gap-2">
					<span class="text-xs font-medium text-[var(--text-secondary)]">Generate example</span>
					<UiSelect
						bind:value={exampleAlg}
						ariaLabel="Generate example signing algorithm"
						minWidth="min-w-[180px]"
						options={EXAMPLE_ALG_OPTIONS}
					/>
				</div>
				<UiTooltip text="Clear">
					<button
						type="button"
						disabled={!token}
						aria-label="Clear"
						onclick={() => {
							token = '';
							verifySecret = '';
							verifyPublicKey = '';
							exampleError = '';
							focusJwtInput();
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

	{#if exampleError}
		<div
			class="mb-3 flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-500"
		>
			<AlertCircle class="h-3.5 w-3.5 shrink-0" />
			<span>{exampleError}</span>
		</div>
	{/if}

	{#if mode === 'decode'}
		<div class="grid flex-1 gap-5 lg:grid-cols-2">
			<!-- Left Column: Single Colorized Encoded Token Card -->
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

					<!-- Single colorized overlay editor -->
					<div class="wb-well relative min-h-[340px] flex-1 overflow-hidden rounded-lg">
						<pre
							bind:this={jwtPreEl}
							aria-hidden="true"
							class="code-editor pointer-events-none absolute inset-0 m-0 overflow-x-hidden overflow-y-auto p-3.5 break-all whitespace-pre-wrap"
							style="scrollbar-gutter: stable;">{#if !coloredSegments}<span
									class="text-[var(--text-muted)]">Paste a JWT to decode and inspect...</span
								>{:else}{#if coloredSegments.prefix}<span class="text-[var(--text-muted)]"
										>{coloredSegments.prefix}</span
									>{/if}{#each coloredSegments.parts as part, idx (idx)}{#if idx > 0}<span
											class="text-[var(--text-muted)]">.</span
										>{/if}<span
										class={idx === 0
											? 'text-rose-700 dark:text-rose-300/90'
											: idx === 1
												? 'text-violet-700 dark:text-violet-300/90'
												: idx === 2
													? 'text-sky-700 dark:text-sky-300/90'
													: 'text-[var(--text-secondary)]'}>{part}</span
									>{/each}{/if}&#10;</pre>

						<textarea
							id="jwt-in"
							bind:this={jwtTextareaEl}
							bind:value={token}
							onscroll={syncJwtScroll}
							spellcheck="false"
							aria-label="Encoded JWT"
							class="code-editor absolute inset-0 h-full w-full resize-none overflow-x-hidden overflow-y-auto bg-transparent p-3.5 break-all text-transparent caret-[var(--text-primary)] outline-none selection:bg-sky-500/25"
							style="scrollbar-gutter: stable;"></textarea>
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

						{#if verifyResult.status === 'verified'}
							<span class="inline-flex items-center gap-1 text-emerald-500">
								<Check class="h-3.5 w-3.5" /> Signature Verified
							</span>
						{:else if verifyResult.status === 'invalid'}
							<span class="inline-flex items-center gap-1 text-rose-500">
								<AlertCircle class="h-3.5 w-3.5" /> Invalid Signature
							</span>
						{:else if decoded?.ok}
							<span class="text-[var(--text-muted)]">Signature unverified</span>
						{/if}
					</div>
				</div>
			</div>

			<!-- Right Column: Decoded Header + Payload (JSON / Claims) + Signature Verification -->
			<div class="flex flex-col gap-4">
				<!-- Decoded Header with JSON / Claims Breakdown tabs -->
				<div class="flex flex-col gap-2">
					<div class="text-xs font-semibold text-[var(--text-primary)]">Decoded Header</div>
					<div class="wb-panel rounded-xl p-2.5">
						<div class="mb-2 flex items-center justify-between px-1.5">
							<UiTabs
								bind:value={headerView}
								items={[
									{ value: 'json', label: 'JSON' },
									{ value: 'claims', label: 'Claims' }
								]}
							/>
							<CopyButton text={headerText} variant="ghost" />
						</div>
						{#if headerView === 'json'}
							<div class="wb-well min-h-[88px] rounded-lg p-3.5">
								{#if headerText}
									<JsonHighlight code={headerText} jwtTooltips={true} />
								{:else}
									<span class="code-editor text-xs text-[var(--text-muted)]">—</span>
								{/if}
							</div>
						{:else}
							<div class="wb-well max-h-[220px] min-h-[88px] overflow-auto rounded-lg">
								{#if headerClaimsList.length > 0}
									<div class="divide-y divide-[var(--border-hairline)]">
										{#each headerClaimsList as claim (claim.key)}
											<div class="flex flex-col gap-1 px-3.5 py-2.5 text-xs">
												<div class="flex items-center gap-2">
													<code
														class="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]"
													>
														{claim.key}
													</code>
													<span class="font-medium text-[var(--text-primary)]">
														{claim.label}
													</span>
												</div>
												<div class="text-[11px] text-[var(--text-muted)]">
													{claim.description}
												</div>
												<div class="font-mono text-xs break-all text-[var(--text-primary)]">
													{claim.formattedValue}
												</div>
											</div>
										{/each}
									</div>
								{:else}
									<div class="p-3.5 font-mono text-xs text-[var(--text-muted)]">—</div>
								{/if}
							</div>
						{/if}
					</div>
				</div>

				<!-- Decoded Payload with JSON / Claims Breakdown tabs -->
				<div class="flex flex-col gap-2">
					<div class="text-xs font-semibold text-[var(--text-primary)]">Decoded Payload</div>
					<div class="wb-panel rounded-xl p-2.5">
						<div class="mb-2 flex items-center justify-between px-1.5">
							<UiTabs
								bind:value={payloadView}
								items={[
									{ value: 'json', label: 'JSON' },
									{ value: 'claims', label: 'Claims' }
								]}
							/>
							<CopyButton text={payloadText} variant="ghost" />
						</div>

						{#if payloadView === 'json'}
							<div class="wb-well max-h-[320px] min-h-[140px] overflow-auto rounded-lg p-3.5">
								{#if payloadText}
									<JsonHighlight code={payloadText} jwtTooltips={true} />
								{:else}
									<span class="code-editor text-xs text-[var(--text-muted)]">—</span>
								{/if}
							</div>
						{:else}
							<div class="wb-well max-h-[320px] min-h-[140px] overflow-auto rounded-lg">
								{#if claimsList.length > 0}
									<div class="divide-y divide-[var(--border-hairline)]">
										{#each claimsList as claim (claim.key)}
											<div class="flex flex-col gap-1 px-3.5 py-2.5 text-xs">
												<div class="flex flex-wrap items-center justify-between gap-2">
													<div class="flex items-center gap-2">
														<code
															class="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]"
														>
															{claim.key}
														</code>
														<span class="font-medium text-[var(--text-primary)]">
															{claim.label}
														</span>
													</div>
													{#if claim.timeInfo?.status}
														<span
															class="rounded-full px-2 py-0.5 font-mono text-[10px] font-medium {claim
																.timeInfo.status === 'expired'
																? 'bg-rose-500/10 text-rose-500'
																: claim.timeInfo.status === 'not-yet-valid'
																	? 'bg-amber-500/10 text-amber-500'
																	: 'bg-emerald-500/10 text-emerald-500'}"
														>
															{claim.timeInfo.status}
														</span>
													{/if}
												</div>
												<div class="text-[11px] text-[var(--text-muted)]">
													{claim.description}
												</div>
												<div class="font-mono text-xs break-all text-[var(--text-primary)]">
													{claim.formattedValue}
													{#if claim.timeInfo}
														<span class="ml-2 text-[11px] text-[var(--text-secondary)]">
															({claim.timeInfo.isoUtc})
														</span>
													{/if}
												</div>
											</div>
										{/each}
									</div>
								{:else}
									<div class="p-3.5 font-mono text-xs text-[var(--text-muted)]">—</div>
								{/if}
							</div>
						{/if}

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

				<!-- JWT Signature Verification (Optional) — jwt.io style -->
				<div class="flex flex-col gap-2">
					<div class="flex flex-wrap items-center justify-between gap-2">
						<div>
							<div class="text-xs font-semibold text-[var(--text-primary)]">
								JWT Signature Verification <span class="font-normal text-[var(--text-muted)]">
									(Optional)
								</span>
							</div>
							<div class="text-[11px] text-[var(--text-muted)]">
								{#if isAsymmetric}
									Enter the public key used to sign the JWT below:
								{:else}
									Enter the secret used to sign the JWT below:
								{/if}
							</div>
						</div>

						{#if isAsymmetric}
							<div class="flex items-center gap-2">
								<span class="text-[11px] font-medium text-[var(--text-secondary)]">
									Public Key Format
								</span>
								<UiSelect
									bind:value={publicKeyFormat}
									ariaLabel="Public Key Format"
									minWidth="min-w-[84px]"
									options={[
										{ value: 'pem', label: 'PEM' },
										{ value: 'jwk', label: 'JWK' },
										{ value: 'jwks', label: 'JWKS' }
									]}
								/>
							</div>
						{:else}
							<div class="flex items-center gap-2">
								<span class="text-[11px] font-medium text-[var(--text-secondary)]">
									Encoding Format
								</span>
								<UiSelect
									bind:value={secretEncoding}
									ariaLabel="Secret Encoding Format"
									minWidth="min-w-[100px]"
									options={[
										{ value: 'utf-8', label: 'UTF-8' },
										{ value: 'base64url', label: 'Base64URL' }
									]}
								/>
							</div>
						{/if}
					</div>

					<div class="wb-panel rounded-xl p-2.5">
						<div class="mb-2 flex items-center justify-between px-1.5">
							<span
								class="flex items-center gap-1.5 font-mono text-xs text-[var(--text-secondary)]"
							>
								<Terminal class="h-3.5 w-3.5 text-[var(--text-muted)]" />
								<span>{isAsymmetric ? 'Public Key' : `Secret (${tokenAlg})`}</span>
							</span>
							<div class="flex items-center gap-1">
								<CopyButton text={isAsymmetric ? verifyPublicKey : verifySecret} variant="ghost" />
								<UiTooltip text="Clear key">
									<button
										type="button"
										disabled={isAsymmetric ? !verifyPublicKey : !verifySecret}
										aria-label="Clear key"
										onclick={() => {
											if (isAsymmetric) verifyPublicKey = '';
											else verifySecret = '';
										}}
										class="wb-icon-btn h-7 w-7"
									>
										<Trash2 class="h-3.5 w-3.5" />
									</button>
								</UiTooltip>
							</div>
						</div>

						{#if isAsymmetric && (publicKeyFormat === 'jwk' || publicKeyFormat === 'jwks')}
							<div class="wb-well overflow-hidden rounded-lg">
								<JsonCodeEditor
									bind:value={verifyPublicKey}
									ariaLabel={publicKeyFormat === 'jwks' ? 'Public Key JWKS' : 'Public Key JWK'}
									placeholder={publicKeyFormat === 'jwks'
										? '{\n  "keys": [\n    {\n      "kty": "RSA",\n      "kid": "...",\n      "e": "AQAB",\n      "n": "..."\n    }\n  ]\n}'
										: '{\n  "kty": "RSA",\n  "e": "AQAB",\n  "n": "..."\n}'}
									class="max-h-[240px] !min-h-[160px]"
								/>
							</div>
						{:else if isAsymmetric}
							<div class="wb-well rounded-lg">
								<textarea
									bind:value={verifyPublicKey}
									spellcheck="false"
									aria-label="Public Key PEM"
									placeholder="-----BEGIN PUBLIC KEY-----&#10;...&#10;-----END PUBLIC KEY-----"
									class="code-editor min-h-[140px] w-full resize-none bg-transparent p-3.5 text-xs outline-none placeholder:text-[var(--text-muted)]"
								></textarea>
							</div>
						{:else}
							<input
								bind:value={verifySecret}
								type="text"
								aria-label="HMAC Secret"
								placeholder="Enter test secret to verify signature locally..."
								class="wb-input code-editor h-9 w-full rounded-lg px-3 text-xs"
							/>
						{/if}

						<div class="mt-2 px-1.5 text-xs">
							{#if verifyResult.status === 'verified'}
								<span class="inline-flex items-center gap-1 text-emerald-500">
									<Check class="h-3.5 w-3.5" /> Signature Verified ({verifyResult.alg})
								</span>
							{:else if verifyResult.status === 'invalid'}
								<span class="inline-flex items-center gap-1 text-rose-500">
									<AlertCircle class="h-3.5 w-3.5" /> Invalid Signature
								</span>
							{:else if verifyResult.status === 'error' || verifyResult.status === 'unsupported'}
								<span class="inline-flex items-center gap-1 text-rose-500">
									<AlertCircle class="h-3.5 w-3.5" />
									{verifyResult.message ?? 'Verification error'}
								</span>
							{:else}
								<span class="text-rose-500/80 dark:text-rose-400/80">
									{isAsymmetric
										? 'Enter a public key to verify the JWT signature.'
										: 'Enter a secret to verify the JWT signature.'}
								</span>
								{#if isAsymmetric && jwksHintUrl}
									<div class="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
										JWKS hint (offline — paste JSON from): <span
											class="text-[var(--text-secondary)] select-all"
										>
											{jwksHintUrl}
										</span>
									</div>
								{/if}
							{/if}
						</div>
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
