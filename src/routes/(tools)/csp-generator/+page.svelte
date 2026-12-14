<script lang="ts">
	import ToolPageShell from '#lib/components/shared/ToolPageShell.svelte';
	import WorkbenchCard from '#lib/components/shared/WorkbenchCard.svelte';
	import CopyButton from '#lib/components/shared/CopyButton.svelte';
	import { getToolBySlug } from '#lib/registry/tools';
	import {
		auditCsp,
		buildCspHeader,
		CSP_DIRECTIVE_LIST,
		CSP_PRESETS,
		formatCspOutputs,
		parseCspHeader,
		type CspDirectiveName,
		type CspDirectives
	} from '#lib/tools/csp-generator/engine';
	import { AlertCircle, CheckCircle2, ShieldAlert, ShieldCheck } from '@lucide/svelte';

	const tool = getToolBySlug('csp-generator')!;

	let directives = $state<CspDirectives>(structuredClone(CSP_PRESETS.sveltekit));
	let parseInput = $state('');
	let parseError = $state('');
	let activeTab = $state<'header' | 'metaTag' | 'vercelJson' | 'nginx'>('header');

	const headerValue = $derived(buildCspHeader(directives));
	const audit = $derived(auditCsp(directives));
	const outputs = $derived(formatCspOutputs(headerValue));

	function applyPreset(name: keyof typeof CSP_PRESETS) {
		directives = structuredClone(CSP_PRESETS[name]);
		parseError = '';
	}

	function updateDirective(name: CspDirectiveName, raw: string) {
		const tokens = raw
			.split(/\s+/)
			.map((s) => s.trim())
			.filter(Boolean);
		if (tokens.length === 0) {
			const next = { ...directives };
			delete next[name];
			directives = next;
		} else {
			directives = { ...directives, [name]: tokens };
		}
	}

	function toggleUpgradeInsecure(checked: boolean) {
		if (checked) {
			directives = { ...directives, 'upgrade-insecure-requests': [] };
		} else {
			const next = { ...directives };
			delete next['upgrade-insecure-requests'];
			directives = next;
		}
	}

	function importExistingCsp() {
		const res = parseCspHeader(parseInput);
		if (!res.ok) {
			parseError = res.error;
			return;
		}
		parseError = '';
		directives = res.value;
	}

	const gradeColor = $derived(
		audit.grade === 'A+' || audit.grade === 'A'
			? 'text-emerald-500 border-emerald-500/30 bg-emerald-500/10'
			: audit.grade === 'B'
				? 'text-amber-500 border-amber-500/30 bg-amber-500/10'
				: 'text-rose-500 border-rose-500/30 bg-rose-500/10'
	);
</script>

<ToolPageShell {tool}>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
		<div class="flex flex-wrap items-center gap-1.5">
			<button type="button" onclick={() => applyPreset('strict')} class="wb-btn">
				Strict (A+)
			</button>
			<button type="button" onclick={() => applyPreset('sveltekit')} class="wb-btn">
				SvelteKit / SPA
			</button>
			<button type="button" onclick={() => applyPreset('static')} class="wb-btn">
				Static Site
			</button>
		</div>

		<div class="flex items-center gap-2">
			<span class={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${gradeColor}`}>
				Grade {audit.grade}
			</span>
			<CopyButton text={outputs[activeTab]} variant="primary" />
		</div>
	</div>

	<div class="mb-4 flex flex-wrap items-center gap-2">
		<input
			bind:value={parseInput}
			type="text"
			spellcheck="false"
			aria-label="Paste existing CSP header to analyze"
			placeholder="Or paste an existing Content-Security-Policy header to parse & audit..."
			class="wb-input code-editor h-9 min-w-[260px] flex-1 rounded-lg px-3 text-xs"
		/>
		<button type="button" onclick={importExistingCsp} class="wb-btn">Parse & Audit</button>
	</div>
	{#if parseError}
		<p class="mb-3 flex items-center gap-1 text-xs text-rose-500">
			<AlertCircle class="h-3.5 w-3.5" />{parseError}
		</p>
	{/if}

	<div class="grid gap-5 lg:grid-cols-12">
		<div class="lg:col-span-7">
			<WorkbenchCard title="CSP Directives" label="POLICY" showIcon>
				<div class="divide-y divide-[var(--border-hairline)]">
					{#each CSP_DIRECTIVE_LIST as item (item.name)}
						<div class="flex flex-col gap-1.5 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-3">
							<div class="w-44 shrink-0">
								<code class="font-mono text-xs font-medium text-[var(--text-primary)]">
									{item.name}
								</code>
								<p class="text-[10px] text-[var(--text-muted)]">{item.description}</p>
							</div>
							{#if item.valueless}
								<label class="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
									<input
										type="checkbox"
										checked={directives[item.name] !== undefined}
										onchange={(e) => toggleUpgradeInsecure(e.currentTarget.checked)}
										class="accent-[var(--accent)]"
									/>
									<span>Enable directive</span>
								</label>
							{:else}
								<input
									type="text"
									spellcheck="false"
									value={(directives[item.name] ?? []).join(' ')}
									oninput={(e) => updateDirective(item.name, e.currentTarget.value)}
									placeholder="'self' https://..."
									class="wb-input code-editor h-8 w-full rounded-md px-2.5 text-xs"
								/>
							{/if}
						</div>
					{/each}
				</div>
			</WorkbenchCard>
		</div>

		<div class="flex flex-col gap-5 lg:col-span-5">
			<WorkbenchCard title="Generated Output" label="EXPORT">
				{#snippet actions()}
					<CopyButton text={outputs[activeTab]} variant="ghost" />
				{/snippet}
				<div class="space-y-3 p-4">
					<div class="flex flex-wrap gap-1.5">
						{#each [{ id: 'header', label: 'HTTP Header' }, { id: 'vercelJson', label: 'vercel.json' }, { id: 'nginx', label: 'Nginx' }, { id: 'metaTag', label: '<meta>' }] as tab (tab.id)}
							<button
								type="button"
								onclick={() => (activeTab = tab.id as typeof activeTab)}
								class={activeTab === tab.id ? 'wb-btn wb-btn-primary' : 'wb-btn'}
							>
								{tab.label}
							</button>
						{/each}
					</div>
					<pre
						class="code-editor max-h-[220px] overflow-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 text-xs break-all whitespace-pre-wrap text-[var(--text-primary)]">{outputs[
							activeTab
						]}</pre>
				</div>
			</WorkbenchCard>

			<WorkbenchCard title="Security Audit" label={`${audit.findings.length} FINDINGS`}>
				<div class="space-y-2 p-4">
					{#if audit.findings.length === 0}
						<p class="flex items-center gap-1.5 text-xs text-emerald-500">
							<CheckCircle2 class="h-4 w-4 shrink-0" />
							No common XSS or clickjacking weaknesses detected.
						</p>
					{:else}
						{#each audit.findings as finding (finding.directive + finding.message)}
							<div
								class="flex items-start gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2.5 text-xs"
							>
								{#if finding.severity === 'high'}
									<ShieldAlert class="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
								{:else if finding.severity === 'medium'}
									<AlertCircle class="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
								{:else}
									<ShieldCheck class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
								{/if}
								<div>
									<code class="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
										{finding.directive}
									</code>
									<p class="mt-0.5 text-[var(--text-secondary)]">{finding.message}</p>
								</div>
							</div>
						{/each}
					{/if}
				</div>
			</WorkbenchCard>
		</div>
	</div>
</ToolPageShell>
