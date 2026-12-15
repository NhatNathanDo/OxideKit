<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import UiSelect from '#lib/components/ui/UiSelect.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import {
		generateBase32Secret,
		generateTotpCode,
		parseOtpAuthUri,
		type TotpAlgorithm
	} from '#lib/tools/totp-generator/engine';
	import { AlertCircle, RefreshCw } from '@lucide/svelte';

	const tool = getToolBySlug('totp-generator')!;

	let secret = $state('JBSWY3DPEHPK3PXP');
	let digits = $state('6');
	let period = $state('30');
	let algorithm = $state('SHA-1');
	let uriInput = $state('');
	let uriError = $state('');

	let nowMs = $state(Date.now());
	let code = $state('------');
	let remaining = $state(30);
	let errorMsg = $state('');

	$effect(() => {
		const timer = setInterval(() => {
			nowMs = Date.now();
		}, 1000);
		return () => clearInterval(timer);
	});

	$effect(() => {
		const s = secret;
		const d = Number(digits) as 6 | 8;
		const p = Number(period);
		const alg = algorithm as TotpAlgorithm;
		const t = nowMs;
		let cancelled = false;

		void generateTotpCode({ secret: s, digits: d, period: p, algorithm: alg }, t).then((res) => {
			if (cancelled) return;
			if (res.ok) {
				code = res.value.code;
				remaining = res.value.remainingSeconds;
				errorMsg = '';
			} else {
				code = '------';
				errorMsg = res.error;
			}
		});
		return () => {
			cancelled = true;
		};
	});

	function importUri() {
		uriError = '';
		const res = parseOtpAuthUri(uriInput);
		if (!res.ok) {
			uriError = res.error;
			return;
		}
		secret = res.value.secret;
		digits = String(res.value.digits);
		period = String(res.value.period);
		algorithm = res.value.algorithm;
	}

	const progressPct = $derived(
		Math.max(0, Math.min(100, (remaining / Math.max(10, Number(period) || 30)) * 100))
	);
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-2">
			<UiTabs
				bind:value={digits}
				items={[
					{ value: '6', label: '6 digits' },
					{ value: '8', label: '8 digits' }
				]}
			/>
			<UiSelect
				bind:value={algorithm}
				ariaLabel="Hash algorithm"
				options={[
					{ value: 'SHA-1', label: 'SHA-1 (default)' },
					{ value: 'SHA-256', label: 'SHA-256' },
					{ value: 'SHA-512', label: 'SHA-512' }
				]}
			/>
			<UiSelect
				bind:value={period}
				ariaLabel="Time step"
				options={[
					{ value: '30', label: '30s period' },
					{ value: '60', label: '60s period' }
				]}
			/>
		</div>

		<button type="button" onclick={() => (secret = generateBase32Secret())} class="wb-btn">
			<RefreshCw class="h-3.5 w-3.5" /><span>Random Secret</span>
		</button>
	</div>

	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Secret / otpauth:// URI" label="CONFIG" showIcon>
			<div class="space-y-4 p-4">
				<div>
					<label
						class="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
						for="totp-sec"
					>
						Base32 Secret Key
					</label>
					<input
						id="totp-sec"
						bind:value={secret}
						type="text"
						placeholder="e.g. JBSWY3DPEHPK3PXP"
						class="wb-input code-editor h-9 w-full rounded-lg px-3 text-xs"
					/>
				</div>

				<div>
					<label
						class="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
						for="totp-uri"
					>
						Import otpauth://totp/... URI (optional)
					</label>
					<div class="flex gap-2">
						<input
							id="totp-uri"
							bind:value={uriInput}
							type="text"
							placeholder="otpauth://totp/Issuer:user@example.com?secret=..."
							class="wb-input code-editor h-9 flex-1 rounded-lg px-3 text-xs"
						/>
						<button type="button" onclick={importUri} class="wb-btn">Parse</button>
					</div>
					{#if uriError}
						<p class="mt-1.5 text-xs text-rose-500">{uriError}</p>
					{/if}
				</div>
			</div>
			{#snippet footer()}
				{#if errorMsg}
					<span class="inline-flex items-center gap-1 text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />{errorMsg}
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">100% local Web Crypto HMAC — never stored</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="Live TOTP Code" label="RFC 6238">
			{#snippet actions()}
				<CopyButton text={errorMsg ? '' : code} variant="primary" />
			{/snippet}
			<div class="flex flex-1 flex-col items-center justify-center gap-4 p-6">
				<div
					class="font-mono text-4xl font-bold tracking-[0.22em] text-[var(--text-primary)] tabular-nums sm:text-5xl"
				>
					{code}
				</div>
				<div class="w-full max-w-xs space-y-1.5">
					<div class="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
						<div
							class="h-full rounded-full bg-emerald-500 transition-all duration-300"
							style="width: {progressPct}%"
						></div>
					</div>
					<div class="flex justify-between font-mono text-[11px] text-[var(--text-muted)]">
						<span>Expires in {remaining}s</span>
						<span>{algorithm}</span>
					</div>
				</div>
			</div>
		</WorkbenchCard>
	</div>
</ToolPageShell>
