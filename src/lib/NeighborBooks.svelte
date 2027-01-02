<script lang="ts">
	import {
		Book3DPreview,
		fetchExternalCover,
		type Book,
		type CoverSource
	} from '@opencoverjp/honbaco-ui';
	import { seriesBookPath } from '#lib/series/series.ts';

	// 「書架で近くに並ぶ本」。本を 3D で出す(背景と床の影なし)。lib.honbaco.com の NeighborBooks とそろえる
	type Neighbor = Pick<Book, 'title' | 'author' | 'binding' | 'bindingSide'> & { isbn: string };
	let { series, books }: { series: string; books: Neighbor[] } = $props();

	// 1 冊ごとに画像数枚と書影の問い合わせが要るので、一覧が画面に近づいてから始める
	let list = $state<HTMLElement>();
	let near = $state(false);
	$effect(() => {
		if (!list || near) return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) near = true;
			},
			{ rootMargin: '300px' }
		);
		observer.observe(list);
		return () => observer.disconnect();
	});

	/** 外部の書影(openBD、Google Books)。無い本は opencover の生成画像のまま */
	let covers = $state<Record<string, { url: string; source: CoverSource | null }>>({});
	$effect(() => {
		if (!near) return;
		let cancelled = false;
		for (const book of books) {
			fetchExternalCover(book).then(({ url, source }) => {
				if (!cancelled && url) covers[book.isbn] = { url, source };
			});
		}
		return () => {
			cancelled = true;
		};
	});

	const credits = $derived([
		...new Set(books.flatMap(({ isbn }) => covers[isbn]?.source?.name ?? []))
	]);
</script>

<ul bind:this={list} class="grid gap-x-6 gap-y-2 sm:grid-cols-2">
	{#each books as book (book.isbn)}
		<li>
			<a
				href={seriesBookPath(series, book.isbn)}
				class="flex h-28 items-center gap-4 rounded p-2 hover:bg-yslate-100"
			>
				<!-- 行の余白にかぶせて、行の高さいっぱいに描く -->
				<span class="-my-2 h-28 w-22 shrink-0">
					{#if near}
						<Book3DPreview
							id="isbn/{book.isbn}"
							frontSrc={covers[book.isbn]?.url}
							onfronterror={() => delete covers[book.isbn]}
							width={88}
							height={112}
							backdrop={false}
							turnable={false}
							binding={book.binding}
							bindingSide={book.bindingSide ?? 'right'}
						/>
					{/if}
				</span>
				<span class="min-w-0">
					<span class="line-clamp-2 font-semibold">{book.title}</span>
					<span class="line-clamp-1 text-sm text-gray-600">{book.author}</span>
				</span>
			</a>
		</li>
	{/each}
</ul>
{#if credits.length}
	<p class="mt-2 text-right text-[10px] text-gray-500">表紙画像: {credits.join('、')}</p>
{/if}
