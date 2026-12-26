<script lang="ts">
	import { seriesPath, type Series } from './series.ts';
	import { countFittingBefore, usedLineWidth } from './flexWrapFit.ts';
	import SeriesCard from './SeriesCard.svelte';

	/**
	 * The 対応シリーズ on the home page: as many cards as fit in `rows` lines of a
	 * `flex-wrap` row, the last of them a もっとみる card linking to `moreHref`.
	 *
	 * Cards are as wide as their names, so how many fit depends on the names
	 * and the window width. Every card is also rendered once, invisible, in a
	 * measuring layer; their widths are replayed through the browser's line
	 * breaking (`countFittingBefore`) whenever the component is resized or the
	 * fonts finish loading.
	 *
	 * With `peekOnMobile`, below the `sm` breakpoint the cards are laid out about
	 * one card wider than the component (the average card plus a gap), and the
	 * row is sized to what they actually take, so it overflows to the right by
	 * roughly a card. Put the component in a horizontal scroller to use it.
	 */
	let {
		series,
		moreHref = '/series',
		rows = 2,
		peekOnMobile = false
	}: {
		series: Series[];
		moreHref?: string;
		rows?: number;
		peekOnMobile?: boolean;
	} = $props();

	/** Tailwind の sm 未満（640px 未満）。 */
	const MOBILE_QUERY = '(max-width: 639.98px)';
	/** How many average cards wider than the component the cards are laid out on mobile. */
	const PEEK_CARDS = 1.5;

	let root: HTMLDivElement;
	let container: HTMLDivElement;
	let measurer: HTMLDivElement;
	/** Number of shelves shown; null until measured (server render, before hydration). */
	let shown = $state<number | null>(null);
	/** Width the row is set to while it peeks past the component; null = the component's width. */
	let peekWidth = $state<number | null>(null);

	function fit() {
		const more = container.lastElementChild;
		if (!more) return;
		const widths = Array.from(measurer.children, (el) => el.getBoundingClientRect().width);
		const trailing = more.getBoundingClientRect().width;
		const gap = parseFloat(getComputedStyle(container).columnGap) || 0;
		// The component's own width, not the row's: the row is resized below, and
		// measuring it would feed that back into the next fit.
		let lineWidth = root.getBoundingClientRect().width;
		const peek = peekOnMobile && widths.length > 0 && matchMedia(MOBILE_QUERY).matches;
		// 1.5 cards wider: a line stops short of its width by up to one card, so what
		// overflows is between about half a card and one and a half — roughly one.
		if (peek) lineWidth += PEEK_CARDS * (widths.reduce((a, b) => a + b, 0) / widths.length + gap);
		shown = countFittingBefore(widths, trailing, lineWidth, gap, rows);
		// +1px so sub-pixel rounding can't push the last card of a line onto the next.
		peekWidth = peek
			? Math.ceil(usedLineWidth(widths.slice(0, shown), trailing, lineWidth, gap)) + 1
			: null;
	}

	$effect(() => {
		// シリーズの一覧が変わったら（測定用のカードも描き直されるので）測り直す。
		void series;
		const resize = new ResizeObserver(fit);
		resize.observe(root);
		// Web フォントの読み込みでカード幅が変わる。
		document.fonts?.ready.then(fit);
		return () => resize.disconnect();
	});
</script>

<div class="relative" bind:this={root}>
	<!-- 測定用: 全カードを見えない状態で並べ、幅だけ測る。縦に積む（items-start）のは、
	     横に並べると flex の縮みで幅が変わるため。高さ 0 で表示には影響しない。 -->
	<div
		bind:this={measurer}
		class="invisible absolute inset-x-0 top-0 flex h-0 flex-col items-start overflow-hidden"
		aria-hidden="true"
		inert
	>
		{#each series as shelf (shelf.name)}
			<SeriesCard
				displayName={shelf.displayName}
				count={shelf.count}
				showCount={false}
				visibility={shelf.visibility}
				href={seriesPath(shelf.name)}
			/>
		{/each}
	</div>

	<!-- 測る前（サーバー描画〜ハイドレーション）は全カードを出して2行ぶんの高さで切る。
	     カードの高さ = 2.75rem + 2.75rem + 枠 2px、2行 + 縦の gap 1.5rem。 -->
	<div
		bind:this={container}
		class="flex flex-wrap gap-x-4 gap-y-6 {shown === null
			? 'max-h-[calc(12.5rem+4px)] overflow-hidden'
			: ''}"
		style:width={peekWidth === null ? undefined : `${peekWidth}px`}
	>
		{#each series.slice(0, shown ?? series.length) as shelf (shelf.name)}
			<SeriesCard
				displayName={shelf.displayName}
				count={shelf.count}
				showCount={false}
				visibility={shelf.visibility}
				href={seriesPath(shelf.name)}
			/>
		{/each}
		<SeriesCard displayName="もっとみる" showThumbnail={false} muted href={moreHref} />
	</div>
</div>
