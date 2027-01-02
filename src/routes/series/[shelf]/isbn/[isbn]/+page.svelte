<script lang="ts">
	import { Breadcrumb } from '@opencoverjp/honbaco-ui';
	import BookCard from '#lib/BookCard.svelte';
	import { spineSrc } from '#lib/cover.ts';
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
		preview={{ bindingSide: data.bindingSide, binding: book.binding }}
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
			<ul class="grid gap-x-6 gap-y-2 sm:grid-cols-2">
				{#each place.neighbors as neighbor (neighbor.isbn)}
					<li>
						<a
							href={seriesBookPath(series.name, neighbor.isbn)}
							class="flex h-28 items-center gap-4 rounded p-2 hover:bg-yslate-100"
						>
							<span class="flex w-10 shrink-0 justify-center">
								<img
									src={spineSrc(neighbor.isbn)}
									alt=""
									loading="lazy"
									class="h-24 w-auto max-w-full object-contain shadow"
								/>
							</span>
							<span class="min-w-0">
								<span class="line-clamp-2 font-semibold">{neighbor.title}</span>
								<span class="line-clamp-1 text-sm text-gray-600">{neighbor.author}</span>
							</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
</div>
