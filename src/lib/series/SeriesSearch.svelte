<script lang="ts">
	import { Search } from '@lucide/svelte';

	/**
	 * Search box for the 対応シリーズ list, submitted as `?q=`.
	 *
	 * - With `action`, Enter navigates there (e.g. `/series?q=文庫`).
	 *   SvelteKit's router handles the GET form client-side; without JS it still
	 *   works as a plain form.
	 * - Without it, Enter does nothing and the caller filters live on `value`.
	 */
	let { value = $bindable(''), action }: { value?: string; action?: string } = $props();

	function handleSubmit(event: SubmitEvent) {
		if (!action) event.preventDefault();
	}
</script>

<form
	role="search"
	method="get"
	{action}
	onsubmit={handleSubmit}
	class="relative mb-4 w-full sm:max-w-sm"
>
	<Search
		class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-yslate-700"
		aria-hidden="true"
	/>
	<input
		type="search"
		name="q"
		bind:value
		placeholder="シリーズを検索（例: 文庫）"
		aria-label="対応シリーズを検索"
		autocomplete="off"
		enterkeyhint="search"
		class="w-full rounded-sm border border-yslate-700 bg-white py-2 pr-3 pl-9 text-sm placeholder:text-yslate-500 focus:border-yslate-900 focus:ring-1 focus:ring-yslate-900"
	/>
</form>
