<script lang="ts">
	import { defaultShelfColor } from '#lib/shelfColor.ts';

	/**
	 * Small card for a series (/series): a recessed shelf of blank books, drawn
	 * like the demo's Bookshelf, above the series name and book count. The card
	 * is as wide as the series name, which never wraps (it is cut with … only if
	 * it is wider than the container).
	 */
	interface Props {
		displayName: string;
		/** Number of books on the shelf; shown under the name when given and `showCount` is on. */
		count?: number;
		/** Show the book count under the name. On by default. */
		showCount?: boolean;
		/**
		 * Show the shelf. Off, the name fills the height of the shelf and
		 * the name together, so the card keeps the same height
		 * (used for the もっとみる card).
		 */
		showThumbnail?: boolean;
		/** Gray name that turns black on hover (used for the もっとみる card). */
		muted?: boolean;
		href: string;
		/** Anything but `public` shows a 非公開 label (only listed on the dev server and staging). */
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

<!-- 段の高さ: 本棚 5.5rem / シリーズ名 2.5rem（冊数を出すときは 3.5rem）。
     SeriesPreview の max-h はこの高さから計算しているので、変えるときは合わせる。
     幅はシリーズ名の長さで決まる（w-max + nowrap）。最低幅はシリーズ名6文字ぶんで、名前の段に付ける:
     1文字 = 1em + 字間 0.05em（tracking-wider）→ 6.3em、それに左右の余白 px-4 の 2rem を足す。
     em は text-sm 基準なので、文字サイズを変えても6文字ぶんのまま。
     ホバー・フォーカス時のオレンジの枠は、カードに重ねた ::after で描く（大きさが変わらず、本棚にも隠れない）。 -->
<a
	{href}
	class="group relative block w-max max-w-full outline-none after:pointer-events-none after:absolute after:inset-0 after:rounded-sm after:border-2 after:border-transparent hover:after:border-orange-400 focus-visible:after:border-orange-400"
>
	<div
		class="grid {hasCount
			? 'grid-rows-[5.5rem_3.5rem]'
			: 'grid-rows-[5.5rem_2.5rem]'} overflow-hidden rounded-sm border border-yslate-300 bg-white"
	>
		{#if showThumbnail}
			<div class="shelf relative" style:--shelf-color={defaultShelfColor}>
				<div class="recess absolute inset-0" aria-hidden="true"></div>
				<div class="books absolute" aria-hidden="true"></div>
				{#if isPrivate}
					<span
						class="absolute top-1 left-1 border border-yslate-900 bg-amber-300 px-1 text-[10px] leading-tight font-semibold tracking-widest text-yslate-950"
					>
						非公開
					</span>
				{/if}
			</div>
		{/if}
		<div
			class="flex min-w-[calc(6.3em+2rem)] flex-col items-center justify-center gap-1.5 px-4 text-sm {showThumbnail
				? ''
				: 'row-span-2'}"
		>
			<h2
				class="max-w-full truncate font-semibold tracking-wider {muted
					? 'text-yslate-500 transition-colors duration-200 group-hover:text-yslate-950'
					: ''}"
			>
				{displayName}
			</h2>
			{#if hasCount}
				<p class="text-[0.6875rem] leading-none tracking-wider text-yslate-700">
					<span class="tabular-nums">{count?.toLocaleString()}</span>冊
				</p>
			{/if}
		</div>
	</div>
</a>

<style>
	/* 背景はデモの本棚（Bookshelf）と同じ、色のグラデーション＋グレインのテクスチャ */
	.shelf {
		--depth: 12px;
		background-image:
			var(--grain),
			linear-gradient(
				to bottom,
				var(--shelf-color),
				color-mix(in srgb, var(--shelf-color) 84%, black)
			);
		background-blend-mode: overlay, normal;
	}

	/* 凹型の棚: 色の違う太い border は角が斜めに継がれるので、そのまま天板・側板・棚板の台形になる。
	   半透明の白黒なので、背景の色とテクスチャは透ける。濃さは Bookshelf に合わせる。
	   inset の影は border の内側（奥の背板）に落ちる */
	.recess {
		border: var(--depth) solid;
		border-color: rgb(0 0 0 / 0.26) rgb(0 0 0 / 0.07) rgb(255 255 255 / 0.22) rgb(0 0 0 / 0.14);
		box-shadow: inset 0 2px 5px rgb(0 0 0 / 0.18);
	}

	/* 無地の本（幅 7px + すき間 1px の繰り返し）。棚板の奥行きの中ほどに立てる。
	   影に filter: drop-shadow() は使わない: iOS Safari では、横スクロール領域（トップページ）で
	   はじめ画面外にあった本が描画されないことがある。box-shadow は要素の内側に出ないので、
	   すき間に落ちる影は半透明の黒で描く */
	.books {
		--margin: calc(var(--depth) + 5px);
		inset: calc(var(--depth) + 9px) var(--margin) calc(var(--depth) * 0.5);
		background: repeating-linear-gradient(
			to right,
			var(--color-yslate-200) 0 7px,
			rgb(0 0 0 / 0.27) 7px 8px
		);
		box-shadow: 0 2px 4px rgb(0 0 0 / 0.35);
	}
	/* 本が途中で切れないよう、幅を本の整数倍（最後のすき間 1px は除く）に切り下げて中央に置く。
	   左の位置も 1px 単位にそろえてにじみを防ぐ。round() 非対応のブラウザでは左右の余白のまま */
	@supports (width: round(down, 100%, 1px)) {
		.books {
			--books-width: calc(round(down, 100% - 2 * var(--margin) + 1px, 8px) - 1px);
			right: auto;
			left: round((100% - var(--books-width)) / 2, 1px);
			width: var(--books-width);
		}
	}
</style>
