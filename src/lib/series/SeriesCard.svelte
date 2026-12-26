<script lang="ts">
	import { ChevronRight } from '@lucide/svelte';
	import thumbnail from './shelf-thumbnail.svg';

	/**
	 * Small card for a series (/series): thumbnail, series name and book count in
	 * tiers of equal height. The card is as wide as the
	 * series name, which never wraps (it is cut with … only if it is wider than
	 * the container).
	 */
	interface Props {
		displayName: string;
		/** Number of books on the shelf; shown as the third tier when given and `showCount` is on. */
		count?: number;
		/** Show the book count as the third tier. On by default. */
		showCount?: boolean;
		/**
		 * Show the thumbnail tier. Off, the name fills the height of the
		 * thumbnail and name tiers together, so the card keeps the same height
		 * (used for the もっとみる card).
		 */
		showThumbnail?: boolean;
		/** Gray name that turns black on hover (used for the もっとみる card). */
		muted?: boolean;
		href: string;
		/** Anything but `public` shows a 非公開 label (only listed on the dev server). */
		visibility?: string;
	}

	let {
		displayName,
		count,
		showCount = true,
		showThumbnail = true,
		muted = false,
		href,
		visibility
	}: Props = $props();

	let isPrivate = $derived(!!visibility && visibility !== 'public');
	let hasCount = $derived(showCount && count != null);
</script>

<!-- 段の高さ: サムネイル 2.75rem（シリーズ名と同じ）/ シリーズ名 2.75rem / 冊数 1.5rem（11px の文字の上下に 6〜7px ずつ）。
     シリーズ名の文字（text-sm）は変えずに、段の高さと左右の余白（px-3）で大きさを出す。冊数を出さないときは2段だけにする
     （空の段が高さを取らないように、行の指定ごと切り替える）。
     幅はシリーズ名の長さで決まる（w-max + nowrap）。最低幅はシリーズ名6文字ぶんで、名前の段（h2）に付ける:
     1文字 = 1em + 字間 0.05em（tracking-wider）→ 6.3em、それに左右の余白 px-3 の 1.5rem を足す。
     md 以上では「>」アイコンと間隔（0.875rem + 0.375rem = 1.25rem）も足す。
     em は h2 の text-sm 基準なので、文字サイズを変えても6文字ぶんのまま。
     ホバー時の 2px 枠: 1px の border に内側 1px の ::after を重ねる。 -->
<a {href} class="group relative block w-max max-w-full">
	<div
		class="relative grid {hasCount
			? 'grid-rows-[2.75rem_2.75rem_1.5rem]'
			: 'grid-rows-[2.75rem_2.75rem]'} overflow-hidden rounded-sm border border-yslate-700 bg-white transition-colors duration-200 group-hover:border-yslate-900 group-hover:bg-yellow-50 after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-[3px] after:border after:border-transparent after:transition-colors after:duration-200 group-hover:after:border-yslate-900"
	>
		<!-- サムネイルは SVG のタイル（27×44px）を横に繰り返す。背景なのでカード幅の計算には入らない。
		     - 本の背4本（幅 6・8・6・7px）。色は黄色 #ead879〜薄い黄色 #faf5d2 のあいだから散らして選んだ固定値。
		     - 各右端に yslate-700 の境界線 1px、左端に白 1px のハイライト。いちばん左の本の左端の線は ::before で足す。
		     - 左右には余白をあける。本が途中で切れないよう、幅はタイルの整数倍にして中央に置く（下の .books）。
		     - 上 8px（約18%）は本の上の空きとして yellow-50、その下に背表紙の上端の境界線 1px。
		     線が画面上でもちょうど 1px になるよう、タイルは段の高さ（2.75rem = 44px）と同じ高さで描き、
		     拡大縮小せず原寸で敷く。段のほうが高くなった場合（ルートの文字サイズが大きいとき）は下端に
		     そろえ、上にできるすき間は段の背景色（yellow-50）で本の上の空きと同じ色にする。
		     url() は必ず "" で囲む: 小さい SVG は Vite が ' を含む data: URL にインライン化するため、
		     囲まないと background-image ごと無効になる。 -->
		{#if showThumbnail}
			<div class="relative bg-yellow-50">
				<div
					class="books absolute inset-x-3 inset-y-0 bg-left-bottom bg-repeat-x before:absolute before:bottom-0 before:-left-px before:h-[36px] before:w-px before:bg-yslate-700"
					style:background-image={`url("${thumbnail}")`}
				></div>
				{#if isPrivate}
					<span
						class="absolute top-1 left-1 border border-yslate-900 bg-amber-300 px-1 text-[10px] leading-tight font-semibold tracking-widest text-yslate-950"
					>
						非公開
					</span>
				{/if}
			</div>
		{/if}
		<h2
			class="flex min-w-[calc(6.3em+1.5rem)] items-center gap-1.5 px-3 text-sm font-semibold tracking-wider md:min-w-[calc(6.3em+2.75rem)] {showThumbnail
				? 'border-t border-yslate-700'
				: 'row-span-2 justify-center'} {muted
				? 'text-yslate-500 transition-colors duration-200 group-hover:text-yslate-950'
				: ''}"
		>
			<!-- モバイルでは「>」を出さない。 -->
			<ChevronRight
				class="hidden h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 md:block"
				aria-hidden="true"
			/>
			<span class="truncate">{displayName}</span>
		</h2>
		{#if hasCount}
			<div
				class="flex items-center justify-end border-t border-yslate-700 px-3 text-[0.6875rem] leading-none tracking-wider text-yslate-700"
			>
				<span class="tabular-nums">{count?.toLocaleString()}</span>冊
			</div>
		{/if}
	</div>
</a>

<style>
	/* 左右に最低 0.5rem の余白を残し、幅をタイル（27px）の整数倍に切り下げて中央に置く。
	   左の位置も 1px 単位にそろえて線のにじみを防ぐ。round() 非対応のブラウザでは inset-x-3 のまま。 */
	@supports (width: round(down, 100%, 1px)) {
		.books {
			--books-width: round(down, 100% - 1rem, 27px);
			right: auto;
			left: round((100% - var(--books-width)) / 2, 1px);
			width: var(--books-width);
		}
	}
</style>
