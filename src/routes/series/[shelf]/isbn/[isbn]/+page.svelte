<script lang="ts">
	import { Breadcrumb, NeighborBooks } from '@opencoverjp/honbaco-ui';
	import BookCard from '#lib/BookCard.svelte';
	import OgMeta from '#lib/OgMeta.svelte';
	import { seriesBookPath, seriesPath } from '#lib/series/series.ts';

	let { data } = $props();
	const { series, book, place, meta } = $derived(data);
</script>

<OgMeta
	title={meta.title}
	description={meta.description}
	url={meta.url}
	image={meta.image}
	type="book"
/>
<svelte:head>
	{#if !data.indexable}
		<meta name="robots" content="noindex" />
	{/if}
	{@html `<script type="application/ld+json">${data.jsonLd}</script>`}
</svelte:head>

<div class="mx-auto p-4 md:w-8/12">
	<Breadcrumb
		items={[
			{ label: 'ホーム', href: '/' },
			{ label: '対応シリーズ', href: '/series' },
			{ label: series.displayName, href: seriesPath(series.name) },
			{ label: '本の詳細' }
		]}
	/>

	<BookCard
		book={{ isbn: book.isbn, book: { ...book, label: series.displayName } }}
		index={0}
		headingLevel={1}
		bindingSide={data.bindingSide}
		binding={book.binding}
	/>

	<div class="my-6 flex flex-wrap items-center justify-between gap-4">
		<dl class="flex flex-wrap gap-x-6 gap-y-2 text-sm text-yslate-800">
			{#if book.year}
				<div class="flex gap-2"><dt class="font-semibold">発行年</dt><dd>{book.year}年</dd></div>
			{/if}
			{#if book.pages}
				<div class="flex gap-2"><dt class="font-semibold">ページ数</dt><dd>{book.pages}ページ</dd></div>
			{/if}
			{#if book.publisherUrl}
				<div class="flex gap-2">
					<dt class="font-semibold">出版社</dt>
					<dd>
						<a
							href={book.publisherUrl}
							target="_blank"
							rel="noopener"
							class="underline underline-offset-2 hover:no-underline">{book.publisher || '出版社'}のページ</a
						>
					</dd>
				</div>
			{/if}
		</dl>
		<a
			href={data.shelfHref}
			class="rounded border border-yslate-700 px-3 py-1.5 text-sm hover:bg-orange-100"
			>{place ? 'この本のある棚を見る' : `${series.displayName}の書架を見る`}</a
		>
	</div>

	{#if place?.neighbors.length}
		<section class="my-10">
			<h2 class="mb-4 text-lg font-semibold tracking-widest">書架で近くに並ぶ本</h2>
			<NeighborBooks
				books={place.neighbors}
				href={(book) => seriesBookPath(series.name, book.isbn)}
			/>
		</section>
	{/if}
</div>
