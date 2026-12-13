<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import UiTabs from '#lib/components/ui/UiTabs.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import { decodeBasicAuth, encodeBasicAuth } from '#lib/tools/basic-auth/engine';

	const tool = getToolBySlug('basic-auth')!;

	// Credentials never saved to sessionStorage
	let mode = $state<'encode' | 'decode'>('encode');
	let username = $state('api_user');
	let password = $state('');
	let headerInput = $state('');

	const encoded = $derived(encodeBasicAuth(username, password));
	const decoded = $derived(headerInput.trim() ? decodeBasicAuth(headerInput) : null);
	const decodedVal = $derived(decoded && decoded.ok ? decoded.value : null);
</script>

<ToolPageShell {tool}>
	<div class="mb-5 flex flex-wrap items-center justify-between gap-2">
		<UiTabs
			bind:value={mode}
			items={[
				{ value: 'encode', label: 'Encode' },
				{ value: 'decode', label: 'Decode' }
			]}
		/>
		<span class="text-xs text-[var(--text-muted)]">
			100% local · Credentials are never stored in browser cache
		</span>
	</div>

	{#if mode === 'encode'}
		<div class="grid gap-5 lg:grid-cols-2">
			<WorkbenchCard title="Credentials" label="USER:PASS">
				<div class="space-y-3 p-4 text-xs">
					<label class="block space-y-1">
						<span class="text-[var(--text-muted)]">Username</span>
						<input
							bind:value={username}
							type="text"
							autocomplete="off"
							class="wb-input h-9 w-full rounded-lg px-3 font-mono"
						/>
					</label>
					<label class="block space-y-1">
						<span class="text-[var(--text-muted)]">Password</span>
						<input
							bind:value={password}
							type="password"
							autocomplete="off"
							placeholder="Enter password..."
							class="wb-input h-9 w-full rounded-lg px-3 font-mono"
						/>
					</label>
				</div>
			</WorkbenchCard>

			<WorkbenchCard title="Generated Header & cURL" label="HTTP BASIC">
				<div class="space-y-3 p-4 text-xs">
					<div>
						<div class="mb-1 flex items-center justify-between text-[var(--text-muted)]">
							<span>Authorization Header</span>
							<CopyButton text={encoded.header} variant="ghost" />
						</div>
						<div class="wb-well rounded-lg p-3 font-mono break-all text-[var(--text-primary)]">
							{encoded.header}
						</div>
					</div>
					<div>
						<div class="mb-1 flex items-center justify-between text-[var(--text-muted)]">
							<span>cURL Snippet</span>
							<CopyButton text={encoded.curl} variant="ghost" />
						</div>
						<div class="wb-well rounded-lg p-3 font-mono break-all text-[var(--text-secondary)]">
							{encoded.curl}
						</div>
					</div>
				</div>
			</WorkbenchCard>
		</div>
	{:else}
		<div class="grid gap-5 lg:grid-cols-2">
			<WorkbenchCard title="Basic Auth Header or Token" label="INPUT" showIcon>
				<textarea
					bind:value={headerInput}
					spellcheck="false"
					aria-label="Basic auth header"
					placeholder="Authorization: Basic YXBpX3VzZXI6c2VjcmV0"
					class="code-editor min-h-[200px] w-full flex-1 resize-none bg-transparent p-4 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
				></textarea>
				{#snippet footer()}
					{#if decoded && !decoded.ok}
						<span class="text-rose-500">{decoded.error}</span>
					{:else}
						<span class="text-[var(--text-muted)]">Accepts full header or raw Base64 token</span>
					{/if}
				{/snippet}
			</WorkbenchCard>

			<WorkbenchCard title="Decoded Credentials" label="OUTPUT">
				{#if decodedVal}
					<dl class="divide-y divide-[var(--border-hairline)] text-xs">
						<div class="flex items-center justify-between gap-2 px-4 py-3">
							<dt class="text-[var(--text-muted)]">Username</dt>
							<dd class="flex items-center gap-1.5 font-mono text-[var(--text-primary)]">
								<span>{decodedVal.username}</span>
								<CopyButton text={decodedVal.username} variant="ghost" />
							</dd>
						</div>
						<div class="flex items-center justify-between gap-2 px-4 py-3">
							<dt class="text-[var(--text-muted)]">Password</dt>
							<dd class="flex items-center gap-1.5 font-mono text-[var(--text-primary)]">
								<span>{decodedVal.password}</span>
								<CopyButton text={decodedVal.password} variant="ghost" />
							</dd>
						</div>
					</dl>
				{:else}
					<div
						class="flex min-h-[200px] items-center justify-center p-4 text-xs text-[var(--text-muted)]"
					>
						Paste a Basic Auth header on the left to decode.
					</div>
				{/if}
			</WorkbenchCard>
		</div>
	{/if}
</ToolPageShell>
