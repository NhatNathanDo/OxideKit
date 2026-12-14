<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTooltip from '#lib/components/ui/UiTooltip.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { decodeX509Pem, type X509CertInfo } from '#lib/tools/x509-decoder/engine';
	import { AlertCircle, Check, Trash2 } from '@lucide/svelte';

	const tool = getToolBySlug('x509-decoder')!;

	let pem = $state('');
	let cert = $state<X509CertInfo | null>(null);
	let error = $state('');

	$effect(() => {
		const raw = pem.trim();
		if (!raw) {
			cert = null;
			error = '';
			return;
		}
		let cancelled = false;
		void decodeX509Pem(raw).then((res) => {
			if (cancelled) return;
			if (res.ok) {
				cert = res.value;
				error = '';
			} else {
				cert = null;
				error = res.error;
			}
		});
		return () => {
			cancelled = true;
		};
	});
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex items-center justify-between gap-2">
		<span class="text-xs text-[var(--text-muted)]">
			Paste any public X.509 certificate PEM block — decoded 100% locally in your browser.
		</span>
		<UiTooltip text="Clear">
			<button type="button" onclick={() => (pem = '')} aria-label="Clear PEM" class="wb-icon-btn">
				<Trash2 class="h-3.5 w-3.5" />
			</button>
		</UiTooltip>
	</div>

	<div class="grid gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Certificate (PEM / Base64 DER)" label="PEM" showIcon>
			<textarea
				bind:value={pem}
				spellcheck="false"
				aria-label="X.509 PEM certificate"
				placeholder="-----BEGIN CERTIFICATE-----&#10;MII...&#10;-----END CERTIFICATE-----"
				class="code-editor min-h-[380px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
			></textarea>
			{#snippet footer()}
				{#if error}
					<span class="inline-flex items-center gap-1 text-rose-500">
						<AlertCircle class="h-3.5 w-3.5" />
						{error}
					</span>
				{:else if cert}
					<span class="inline-flex items-center gap-1 text-emerald-500">
						<Check class="h-3.5 w-3.5" /> X.509 v{cert.version} decoded
					</span>
				{:else}
					<span class="text-[var(--text-muted)]">Zero uploads · Web Crypto SHA-256</span>
				{/if}
			{/snippet}
		</WorkbenchCard>

		<WorkbenchCard title="Certificate Details" label="X.509">
			{#if cert}
				<dl class="divide-y divide-[var(--border-hairline)] text-xs">
					{#each [['Subject', cert.subject], ['Issuer', cert.issuer], ['Serial Number', cert.serialNumber], ['Valid From', cert.notBefore], ['Valid Until', cert.notAfter], ['Status', cert.isExpired ? `Expired (${Math.abs(cert.daysRemaining)}d ago)` : `Active (${cert.daysRemaining}d remaining)`], ['Public Key', cert.publicKeyAlgorithm], ['Signature Alg', cert.signatureAlgorithm], ['SHA-256 Fingerprint', cert.sha256Fingerprint]] as [label, val] (label)}
						<div class="flex items-start justify-between gap-3 px-4 py-2.5">
							<dt class="shrink-0 text-[var(--text-muted)]">{label}</dt>
							<dd
								class="flex min-w-0 items-center gap-1.5 text-right font-mono break-all text-[var(--text-primary)]"
							>
								<span>{val}</span>
								<CopyButton text={val} variant="ghost" />
							</dd>
						</div>
					{/each}
					{#if cert.subjectAltNames.length > 0}
						<div class="px-4 py-2.5">
							<dt class="mb-1.5 text-[var(--text-muted)]">Subject Alternative Names (SANs)</dt>
							<dd class="flex flex-wrap gap-1.5 font-mono text-[11px] text-[var(--text-primary)]">
								{#each cert.subjectAltNames as san (san)}
									<span class="wb-well rounded px-2 py-0.5">{san}</span>
								{/each}
							</dd>
						</div>
					{/if}
				</dl>
			{:else}
				<div
					class="flex min-h-[380px] items-center justify-center p-6 text-xs text-[var(--text-muted)]"
				>
					Paste a PEM certificate on the left to inspect its fields.
				</div>
			{/if}
		</WorkbenchCard>
	</div>
</ToolPageShell>
