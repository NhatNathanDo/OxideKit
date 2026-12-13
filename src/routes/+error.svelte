<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { Home } from '@lucide/svelte';
</script>

<svelte:head>
	<title>{page.status} — DevSpace</title>
</svelte:head>

<div class="mx-auto flex max-w-lg flex-col items-center justify-center py-24 text-center">
	<span class="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400">
		Error {page.status}
	</span>
	<h1 class="mt-2 text-2xl font-bold text-zinc-950 dark:text-zinc-50">
		{page.status === 404 ? 'Tool or page not found' : 'Something went wrong'}
	</h1>
	<p class="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
		{page.error?.message || 'The requested resource could not be loaded.'}
	</p>
	<a
		href={resolve('/')}
		class="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
	>
		<Home class="h-4 w-4" />
		<span>Back to DevSpace</span>
	</a>
</div>
