<script lang="ts">
	import { ShelfViewer } from '@opencoverjp/honbaco-ui/shelf';
	import BuyLinks from '#lib/BuyLinks.svelte';
	import { seriesApiBase, seriesPath } from '#lib/series/series.ts';

	let { data } = $props();
	const series = $derived(data.series);
</script>

<ShelfViewer
	data={data.viewer}
	apiBase={seriesApiBase(series.libName, series.name)}
	sourceUrl="https://opencover.jp{seriesPath(series.name)}"
	siteName="opencover"
	icon="/favicon-32x32.png"
	title="{series.displayName} | opencover"
>
	{#snippet bookActions(book)}
		{#if book.isbn}
			<BuyLinks isbn={book.isbn} />
		{/if}
	{/snippet}
</ShelfViewer>
