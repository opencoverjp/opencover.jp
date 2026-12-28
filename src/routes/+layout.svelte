<script lang="ts">
  import "../app.css";
	import { afterNavigate } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import { setCoverApiBase } from '@opencoverjp/honbaco-ui';
	import Header from "../lib/Header.svelte";
	import Footer from "../lib/Footer.svelte";
	import { isStaging } from "#lib/staging.ts";
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// 書架の「本の詳細」の表紙に、外部書影も使う(src/lib/server/coverInfo.ts)
	setCoverApiBase('/api/cover-info');

	// 書架ページに埋め込むビューア。サイトの枠も計測も付けない(計測は親ページがする)
	const isShelfViewer = $derived(/^\/series\/[^/]+\/iframe$/.test(page.url.pathname));

	// 計測しないページ。ステージングは本番の数字に混ぜない
	const isUntracked = $derived(isShelfViewer || isStaging);

	// サイト内での移動を GTM に伝える(GTM 側はカスタムイベント page_view で受ける)。
	// 最初の表示は GTM が自分で数えるので送らない。検索欄の入力や棚の移動は shallow な goto で、
	// page.url が変わらないので数えない。(引数の shallow では判定しない: そうした履歴へ
	// 別のページから「戻る」ときも true になる)
	let lastPathname: string | undefined;
	afterNavigate(({ to, type }) => {
		const moved = page.url.pathname !== lastPathname;
		lastPathname = page.url.pathname;
		if (type === 'enter' || !moved || !to || isUntracked) return;
		window.dataLayer = window.dataLayer ?? [];
		window.dataLayer.push({
			event: 'page_view',
			page_path: to.url.pathname + to.url.search,
			page_title: document.title
		});
	});
</script>

<svelte:head>
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
  <link rel="manifest" href="/site.webmanifest">
	{#if !isUntracked}
	<!-- Google タグ。/7cye/ は Cloudflare の Google tag gateway の計測パスで、GTM-MPGLQ8VW を返す
	     (開発サーバーには無い)。gateway を無効にしたりパスを変えたりすると計測が止まるので、
	     ここも直すこと。この script を変えたら vite.config.js の CSP のハッシュも替える。
	     gateway が自動で差し込む script は CSP で止まる(コンソールにエラーが2件出る)。 -->
	{@html `<script>(function(w,d,s,l){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='/7cye/';f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer');</script>`}
  {@html `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "93b323d9ed184579948095473421a257"}'></script>`}
	{/if}
</svelte:head>

{#if isShelfViewer}
	{@render children()}
{:else}
{#if navigating.to}
  <div class="loading-indicator">
    <div class="spinner"></div>
    <p>読み込み中...</p>
  </div>
{/if}

{#if !isUntracked}
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-MPGLQ8VW" title="Google Tag Manager" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
{/if}

<div class="flex flex-col min-h-screen justify-between">
  <div class="fixed top-0 left-0 right-0 z-50">
    <Header />
  </div>
  
  <main class="flex-grow pt-header">
		<div class="max-w-screen-xl mx-auto px-4 md:px-0">
			{@render children()}
		</div>
	</main>

	<Footer />

</div>
{/if}

<style>
  :global(:root) {
    --header-height: 69px;
  }
  
  .pt-header {
    padding-top: var(--header-height);
  }

  .loading-indicator {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(255, 255, 255, 0.7);
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    z-index: 1000;
  }

  .spinner {
    width: 40px;
    height: 40px;
    border: 4px solid #f3f3f3;
    border-top: 4px solid #3498db;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
</style>