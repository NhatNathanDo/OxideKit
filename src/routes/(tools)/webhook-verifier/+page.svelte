<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import {
		signWebhookPayload,
		verifyWebhookSignature,
		type WebhookProvider
	} from '#lib/tools/webhook-verifier/engine';
	import { AlertCircle, Check, Sparkles } from '@lucide/svelte';

	const tool = getToolBySlug('webhook-verifier')!;

	let provider = $state('github');
	let secret = $state('whsec_oxidekit_demo');
	let timestamp = $state('1700000000');
	let payload = $state('{"event":"invoice.paid","id":"evt_123"}');
	let signatureHeader = $state('');
	let verifyStatus = $state<{
		ok: boolean;
		valid?: boolean;
		expected?: string;
		detail: string;
	} | null>(null);

	async function generateSampleSig() {
		const res = await signWebhookPayload(provider as WebhookProvider, payload, secret, timestamp);
		if (res.ok) {
			signatureHeader = res.value.headerValue;
		}
	}

	$effect(() => {
		const p = provider as WebhookProvider;
		const body = payload;
		const sec = secret;
		const sig = signatureHeader;
		const ts = timestamp;
		let cancelled = false;

		if (!sig.trim()) {
			verifyStatus = null;
			return;
		}

		void verifyWebhookSignature({
			provider: p,
			payload: body,
			secret: sec,
			signatureHeader: sig,
			timestamp: ts
		}).then((res) => {
			if (cancelled) return;
			if (res.ok) verifyStatus = { ok: true, ...res.value };
			else verifyStatus = { ok: false, detail: res.error };
		});
		return () => {
			cancelled = true;
		};
	});
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<UiTabs
			bind:value={provider}
			items={[
				{ value: 'github', label: 'GitHub' },
				{ value: 'stripe', label: 'Stripe' },
				{ value: 'slack', label: 'Slack' },
				{ value: 'generic', label: 'Generic HMAC' }
			]}
		/>
		<button type="button" onclick={generateSampleSig} class="wb-btn">
			<Sparkles class="h-3.5 w-3.5" /><span>Sign Payload</span>
		</button>
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-2">
		<WorkbenchCard title="Raw Webhook Payload" label="BODY" showIcon>
			<textarea
				bind:value={payload}
				spellcheck="false"
				aria-label="Webhook payload"
				placeholder="Paste exact raw request body..."
				class="code-editor min-h-[320px] w-full flex-1 resize-none bg-transparent p-3.5 outline-none"
			></textarea>
		</WorkbenchCard>

		<WorkbenchCard title="Secret & Signature Header" label="VERIFICATION">
			<div class="space-y-4 p-4">
				<div>
					<label class="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]" for="wh-sec">
						Signing Secret
					</label>
					<input
						id="wh-sec"
						bind:value={secret}
						type="text"
						class="wb-input code-editor h-9 w-full rounded-lg px-3 text-xs"
					/>
				</div>

				{#if provider === 'stripe' || provider === 'slack'}
					<div>
						<label
							class="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
							for="wh-ts"
						>
							Timestamp (Unix seconds)
						</label>
						<input
							id="wh-ts"
							bind:value={timestamp}
							type="text"
							class="wb-input code-editor h-9 w-full rounded-lg px-3 text-xs"
						/>
					</div>
				{/if}

				<div>
					<div class="mb-1.5 flex items-center justify-between">
						<label class="text-xs font-medium text-[var(--text-secondary)]" for="wh-sig">
							Signature Header Value
						</label>
						<CopyButton text={signatureHeader} variant="ghost" />
					</div>
					<textarea
						id="wh-sig"
						bind:value={signatureHeader}
						spellcheck="false"
						placeholder={provider === 'github'
							? 'sha256=...'
							: provider === 'stripe'
								? 't=...,v1=...'
								: 'Paste signature...'}
						class="wb-input code-editor h-24 w-full resize-none rounded-lg p-3 text-xs"></textarea>
				</div>

				{#if verifyStatus}
					<div
						class="rounded-lg border p-3 text-xs {verifyStatus.ok && verifyStatus.valid
							? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
							: 'border-rose-500/30 bg-rose-500/10 text-rose-500'}"
					>
						<div class="flex items-center gap-1.5 font-medium">
							{#if verifyStatus.ok && verifyStatus.valid}
								<Check class="h-3.5 w-3.5" />
							{:else}
								<AlertCircle class="h-3.5 w-3.5" />
							{/if}
							<span>{verifyStatus.detail}</span>
						</div>
						{#if verifyStatus.expected && !verifyStatus.valid}
							<div class="mt-2 font-mono text-[11px] break-all opacity-90">
								Expected: {verifyStatus.expected}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		</WorkbenchCard>
	</div>
</ToolPageShell>
