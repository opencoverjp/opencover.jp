<script lang="ts">
	import { Breadcrumb } from '@opencoverjp/honbaco-ui';
	import {
		markTourSeen,
		ShelfEmbed,
		shelfSearch,
		shouldAutoOpenTour,
		type ShelfView
	} from '@opencoverjp/honbaco-ui/shelf';
	import { CircleHelp } from '@lucide/svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import BuyLinks from '#lib/BuyLinks.svelte';
	import OgMeta from '#lib/OgMeta.svelte';
	import LoadingMark from '#lib/series/LoadingMark.svelte';
	import { seriesPath } from '#lib/series/series.ts';

	let { data } = $props();
	const series = $derived(data.series);
	const shelf = $derived(series.name);
	const path = $derived(seriesPath(shelf));
	// いま見ている棚とその総数。最初は loader の値で、あとは handleViewChange が上書きする。
	let pos = $derived(data.pos);
	let totalPages = $derived(data.pagination.totalPages);
	const title = $derived(
		pos > 1
			? `${series.displayName} (${pos}/${totalPages}) | opencover`
			: `${series.displayName} | opencover`
	);

	// 見ている棚・並べ替え・検索をアドレスバーに写す。`shallow` を外すと、棚を移るたびに
	// load が走って oc-lib を引き直してしまう。shallow の goto は `page.url` を変えないので、
	// 今のアドレスは `page.shallow?.url ?? page.url` で読む。
	function handleViewChange(view: ShelfView, viewTotalPages: number) {
		pos = view.pos;
		totalPages = viewTotalPages;
		const next =
			resolve('/series/[shelf]/[[pos=shelfpos]]', {
				shelf,
				pos: view.pos > 1 ? String(view.pos) : undefined
			}) + shelfSearch(shelf, view, data.defaultSort);
		const current = page.shallow?.url ?? page.url;
		if (next === current.pathname + current.search) return;
		goto(next, { shallow: true, replace: true, state: page.state });
	}

	// 使い方ガイドは初回だけ自動で開く。localStorage を読むので、マウント後に決める。
	let tourOpen = $state(false);
	$effect(() => {
		tourOpen = shouldAutoOpenTour();
	});
</script>

<OgMeta
	{title}
	description="{series.displayName}の本棚です。opencoverが生成した背表紙画像{series.count.toLocaleString()}冊分を眺められます。"
	url="https://opencover.jp{path}"
/>

<div class="mt-4 mb-8 md:px-4">
	<ShelfEmbed
		basePath={path}
		{shelf}
		pagination={data.pagination}
		shelves={data.shelves}
		initialPos={data.pos}
		initialSort={data.sort}
		initialKeyword={data.keyword}
		initialFilters={data.filters}
		initialZoom={data.zoom}
		onViewChange={handleViewChange}
		capToWindow
		fullBleedMobile
		tour
		bind:tourOpen
		onTourDone={markTourSeen}
	>
		{#snippet header()}
			<!-- Breadcrumb の mb-4 は打ち消し、余白は行の側で持つ -->
			<div class="mb-4 flex items-center gap-2 [&_nav]:mb-0">
				<div class="min-w-0 flex-1">
					<Breadcrumb
						items={[
							{ label: 'ホーム', href: '/' },
							{ label: '対応シリーズ', href: '/series' },
							{ label: series.displayName }
						]}
					/>
				</div>
				<button
					type="button"
					class="flex shrink-0 cursor-pointer items-center gap-1 rounded border border-yslate-700 p-2 text-sm hover:bg-orange-100 sm:px-3 sm:py-1.5"
					aria-label="使い方ガイドを見る"
					onclick={() => (tourOpen = true)}
				>
					<CircleHelp class="h-4 w-4" />
					<span class="hidden sm:inline">使い方</span>
				</button>
			</div>
		{/snippet}
		{#snippet loadingMark()}
			<LoadingMark />
		{/snippet}
		<!-- モバイルでは本の詳細をこちら側で開くので、iframe/+page.svelte と同じものを渡す -->
		{#snippet bookActions(book)}
			{#if book.isbn}
				<BuyLinks isbn={book.isbn} />
			{/if}
		{/snippet}
	</ShelfEmbed>
</div>
