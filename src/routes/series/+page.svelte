<script lang="ts">
	import type { PageData } from './$types';
	import OgMeta from '#lib/OgMeta.svelte';
	import SeriesCard from '#lib/series/SeriesCard.svelte';
	import SeriesSearch from '#lib/series/SeriesSearch.svelte';
	import { Breadcrumb } from '@opencoverjp/honbaco-ui';
	import { filterSeries, seriesPath } from '#lib/series/series.ts';
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';

	let { data }: { data: PageData } = $props();

	// 検索語は URL の ?q= と同期する（結果を共有できる）。
	const queryFromUrl = (url: { searchParams: { get(name: string): string | null } }) =>
		url.searchParams.get('q') ?? '';
	let query = $state(queryFromUrl(page.url));

	// 戻る/進む などで同じページのまま URL が変わったら、入力欄を URL に合わせる。
	afterNavigate(({ to, shallow, type }) => {
		if (shallow && type === 'goto') return;
		if (to) query = queryFromUrl(to.url);
	});

	// 入力に合わせて URL を書き換える。shallow なので load は再実行されず、replace なので
	// 履歴も1文字ごとには積まれない。URL がすでに一致していれば何もしない
	// （初回表示時はルーター初期化前に呼ばないため）。
	//
	// Kit 3 の shallow goto は `page.url` を更新せず `page.shallow.url` を更新する。
	// `page.url` と比べると永遠に一致せず goto が無限に続く（ブラウザが固まる）ので、
	// 現在のアドレスバーの URL は必ず `page.shallow?.url ?? page.url` から読む。
	// `state` も渡さない: `page.state` を読むと goto のたびに effect が再実行される。
	$effect(() => {
		const q = query.trim();
		const current = page.shallow?.url ?? page.url;
		if (q === queryFromUrl(current)) return;
		const url = new URL(current.href);
		if (q) url.searchParams.set('q', q);
		else url.searchParams.delete('q');
		goto(url, { shallow: true, replace: true });
	});
	const filtered = $derived(filterSeries(data.series, query));
	const totalBooks = $derived(data.series.reduce((n, s) => n + s.count, 0));
</script>

<OgMeta
	title="対応シリーズ | opencover"
	description="opencoverが背表紙画像に対応している文庫・新書などのシリーズの一覧です。シリーズごとの本棚を眺められます。"
	url="https://opencover.jp/series"
/>

<div class="w-full py-4 md:px-4">
	<Breadcrumb
		items={[
			{ label: 'ホーム', href: '/' },
			{ label: '対応シリーズ', href: '/series' }
		]}
	/>

	<h1 class="my-4 text-2xl font-semibold tracking-widest">対応シリーズ</h1>

	<!-- 折り返すと日本語の文の間に空白が入るため1行で書く -->
	<p class="my-4 leading-relaxed text-gray-700">opencoverが背表紙画像に対応している、文庫・新書などのシリーズです。現在、{data.series.length}シリーズ、約{(Math.floor(totalBooks / 1000) * 1000).toLocaleString()}冊を掲載しています。シリーズを選ぶと、背表紙が並んだ本棚を眺められます。</p>
	<p class="my-4 leading-relaxed text-gray-700">ここに並ぶ背表紙画像は、すべて<a href="/how-to-use" class="font-semibold underline underline-offset-2 hover:no-underline">opencoverのAPI</a>で取得できます。</p>

	<SeriesSearch bind:value={query} />

	{#if filtered.length === 0}
		<p class="py-8 text-sm text-gray-700" role="status">
			{#if query.trim()}
				「{query.trim()}」に一致するシリーズはありません。
			{:else}
				対応シリーズはまだありません。
			{/if}
		</p>
	{:else}
		<div
			class="mb-8 flex flex-wrap gap-x-4 gap-y-6 rounded-sm bg-yslate-100 p-4 inset-shadow-sm sm:p-6"
		>
			{#each filtered as series (series.name)}
				<SeriesCard
					displayName={series.displayName}
					count={series.count}
					visibility={series.visibility}
					href={seriesPath(series.name)}
				/>
			{/each}
		</div>
	{/if}

	<section class="mt-12 mb-8 max-w-3xl leading-relaxed text-gray-700">
		<h2 class="mb-4 text-xl font-semibold tracking-widest text-yslate-950">
			シリーズ追加のリクエスト
		</h2>
		<p>追加してほしいシリーズがありましたら、<a href="/contact" class="font-semibold underline underline-offset-2 hover:no-underline">お問い合わせ</a>ください。</p>
	</section>
</div>
