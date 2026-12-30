<script lang="ts">
	import { Breadcrumb } from '@opencoverjp/honbaco-ui';
	import {
		bookInHash,
		BookUrl,
		markTourSeen,
		ShelfEmbed,
		shelfSearch,
		shouldAutoOpenTour,
		type ShelfBook,
		type ShelfView
	} from '@opencoverjp/honbaco-ui/shelf';
	import { CircleHelp } from '@lucide/svelte';
	import { afterNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import BuyLinks from '#lib/BuyLinks.svelte';
	import OgMeta from '#lib/OgMeta.svelte';
	import LoadingMark from '#lib/series/LoadingMark.svelte';
	import { seriesBookPath, seriesPath } from '#lib/series/series.ts';

	let { data } = $props();
	const series = $derived(data.series);
	const shelf = $derived(series.name);
	const path = $derived(seriesPath(shelf));
	// 詳細(Modal)を開いている本
	let openBook = $state.raw<ShelfBook | null>(null);
	// いま見ている棚とその総数。最初は loader の値で、あとは handleViewChange が上書きする。
	let pos = $derived(data.pos);
	let totalPages = $derived(data.pagination.totalPages);
	const title = $derived(
		openBook
			? `『${openBook.title}』(${series.displayName}) | opencover`
			: pos > 1
			? `${series.displayName} (${pos}/${totalPages}) | opencover`
			: `${series.displayName} | opencover`
	);

	// 見ている棚・並べ替え・検索をアドレスバーに写す。`shallow` を外すと、棚を移るたびに
	// load が走って oc-lib を引き直してしまう。shallow の goto は `page.url` を変えないので、
	// 今のアドレスは `page.shallow?.url ?? page.url` で読む。
	function handleViewChange(view: ShelfView, viewTotalPages: number) {
		pos = view.pos;
		totalPages = viewTotalPages;
		// 本の詳細を開いている間は本の URL なので、閉じてから写す(棚の移動は遅れて届く)
		if (bookUrl.active) {
			pendingView = [view, viewTotalPages];
			return;
		}
		const next =
			resolve('/series/[shelf]/[[pos=shelfpos]]', {
				shelf,
				pos: view.pos > 1 ? String(view.pos) : undefined
			}) + shelfSearch(shelf, view, data.defaultSort);
		const current = page.shallow?.url ?? page.url;
		if (next === current.pathname + current.search) return;
		goto(next, { shallow: true, replace: true, state: page.state });
	}

	// 本の詳細を開いている間、アドレスバーを本のページの URL にする。
	let embed = $state<ReturnType<typeof ShelfEmbed>>();
	let pendingView: [ShelfView, number] | null = null;
	const bookUrl = new BookUrl({
		show: (isbn, replace) =>
			goto(resolve('/series/[shelf]/isbn/[isbn]', { shelf, isbn }), {
				shallow: true,
				replace,
				state: { book: isbn }
			}),
		back: () => history.back(),
		close: () => embed?.closeBook(),
		idle: () => {
			const view = pendingView;
			pendingView = null;
			if (view) handleViewChange(...view);
		}
	});
	function handleBookChange(book: ShelfBook | null) {
		openBook = book;
		bookUrl.set(book?.isbn ?? null);
	}
	const bookInAddress = () => location.pathname.match(/\/isbn\/(\d{13})$/)?.[1];
	// 「戻る」で書架の URL に戻った(閉じるボタンから戻ったときも通る)
	function handlePopstate() {
		if (!bookInAddress()) bookUrl.popped();
	}
	// 「進む」などで本の URL の履歴に来たら、詳細は開き直さず、本のページを表示する。
	// goto で置き換えると、Kit はこの履歴を書架の shallow な履歴のままとみなし、次に「戻る」で
	// URL だけが変わって書架が出ない。読み直せば正しく扱われる。
	afterNavigate(({ type }) => {
		if (type === 'popstate' && bookInAddress() && !bookUrl.active) location.reload();
	});

	// 本のページの「この本のある棚を見る」(#book=…)から来たら、その本の詳細を開く。
	// 先に # を消しておく。残すと、閉じた後や「戻る」で来たときにまた開いてしまう。
	afterNavigate(async () => {
		const isbn = bookInHash(location.hash);
		if (!isbn) return;
		await goto(location.pathname + location.search, {
			shallow: true,
			replace: true,
			state: page.state
		});
		embed?.showBook(isbn);
	});

	// 使い方ガイドは初回だけ自動で開く。localStorage を読むので、マウント後に決める。
	// 本の詳細を開くときは重なるので出さず、次に書架を開いたときに出す。
	let tourOpen = $state(false);
	$effect(() => {
		tourOpen = !bookInHash(location.hash) && shouldAutoOpenTour();
	});
</script>

<svelte:window onpopstate={handlePopstate} />

<OgMeta
	{title}
	description="{series.displayName}の本棚です。opencoverが生成した背表紙画像{series.count.toLocaleString()}冊分を眺められます。"
	url="https://opencover.jp{openBook?.isbn ? seriesBookPath(shelf, openBook.isbn) : path}"
/>

<div class="mt-4 mb-8 md:px-4">
	<ShelfEmbed
		bind:this={embed}
		onBookChange={handleBookChange}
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
