<script lang="ts">
  import "../app.css";
  import { ChevronRight } from "@lucide/svelte";
  import DemoPanel from "../lib/DemoPanel.svelte";
  import FlipNumber from "../lib/FlipNumber.svelte";
  import { spineSrc } from "../lib/cover";
  import OgMeta from "../lib/OgMeta.svelte";
  import honbacoLibraryImg from "../lib/assets/honbaco-library.png";
  import honbacoImg from "../lib/assets/honbaco.png";
  import opencover3dViewerImg from "../lib/assets/3dviewer.png";
  import { demoIsbns } from "../lib/demoIsbns";
  import SeriesPreview from "../lib/series/SeriesPreview.svelte";
  import { approxBookCount } from "../lib/series/series";
  import shopItems from "../lib/shopItems.json";
  import { AD_NOTICE } from "../lib/shopLinks";

  let { data } = $props();
</script>

<svelte:head>
  <!-- デモで最初に表示する背表紙は、JS の読み込みを待たずに取得を始める -->
  <link rel="preload" as="image" href={spineSrc(demoIsbns[0])} fetchpriority="high" />
</svelte:head>

<OgMeta url="https://opencover.jp/" />

<div
  class="group relative overflow-hidden bg-no-repeat bg-cover h-[300px] md:h-[500px]"
  style="
  background-image: url('/bookshelf-bg.jpg');
  background-repeat: repeat-y;
  background-size: 100%;
  background-attachment: fixed;
  "
>
  <div
    class="absolute top-0 right-0 bottom-0 left-0 w-full h-full overflow-hidden bg-linear-to-b from-orange-300/50 to-orange-900/60"
  >
    <div class="flex justify-center items-center h-full">
      <div
        class="flex flex-col items-center text-center text-white px-6 md:px-12"
      >
        <h1
          class="text-4xl md:text-6xl font-bold drop-shadow-[0_12px_12px_rgba(0,0,0,1)] md:drop-shadow-[0_16px_16px_rgba(0,0,0,1)] mt-0 mb-6 tracking-widest"
        >
          opencover
        </h1>
        <h2
          class="text-lg md:text-2xl font-bold drop-shadow-[0_4px_4px_rgba(0,0,0,1)] md:drop-shadow-[0_8px_8px_rgba(0,0,0,1)] mb-8"
        >
          みんなでつくる書籍カバー
        </h2>
        <div
          class="text-sm md:text-base font-semibold bg-orange-900/10 border border-white rounded px-4 py-2 size-fit"
        >
          プレビュー版
        </div>
      </div>
    </div>
  </div>
  <!-- 画像の説明は、ヒーローにマウスを乗せたときだけ表示する -->
  <div
    class="absolute right-2 bottom-2 bg-black text-gray-200 opacity-0 group-hover:opacity-70 transition-opacity text-xs px-2 py-1 rounded"
  >
    opencover背表紙で作成した本棚画像
  </div>
</div>

<div class="container mx-auto py-4">
  <div class="mt-8 mb-4 tracking-widest">
    <h2 class="text-2xl font-bold mb-4">本のカバー画像を、だれでも自由に</h2>
    <h3 class="text-2xl ">opencoverとは</h3>
  </div>

  <div class="text-md sm:text-lg md:text-lg lg:text-lg leading-loose my-4">
    本の背表紙などのカバー画像を生成し、配信するウェブAPIです。ISBNを入れたURLを指定するだけで、画像を表示できます。非営利のプロジェクトとして運営しており、どなたでも自由にお使いいただけます。
    <a
      href="how-to-use"
      class="p-2 px-4 text-sm border border-yslate-300 rounded-full hover:bg-yslate-100"
    >
      使いかたへ
    </a>
  </div>

  {#if data.series.length > 0}
    <div class="flex flex-col items-center text-lg my-8 rounded-lg border border-yslate-300 px-4 py-6">
      <div class="border-b border-yslate-300 px-8 pb-2 mb-4 font-bold tracking-widest">対応書籍</div>
      <div class="flex items-center gap-2">
        約 <FlipNumber value={approxBookCount(data.series)} /> 冊
      </div>
      <div class="mt-4 text-center text-xs text-gray-500">
        対応書籍とは、待ち時間なく背表紙画像が返ってくる書籍のことです。
      </div>
    </div>
  {/if}

  <h3 class="text-2xl font-bold mt-8 mb-4 tracking-widest">試してみる</h3>

  <DemoPanel isbns={demoIsbns} />

  {#if data.series.length > 0}
    <!-- 見出しそのものを一覧へのリンクにする。-ml-2 + px-2 で、ホバー背景を付けても文字の左端は揃えたまま。 -->
    <h3 class="flex items-center text-2xl font-bold mt-8 mb-4 tracking-widest">
      <a
        href="/series"
        class="-ml-2 inline-flex items-center gap-1 rounded px-2 py-1 transition-colors hover:bg-yslate-100"
      >
        対応シリーズ
        <ChevronRight class="h-6 w-6 text-gray-400" strokeWidth={3} aria-hidden="true" />
      </a>
    </h3>

    <div class="mb-6">
      背表紙画像に対応している文庫・新書などのシリーズです。シリーズごとの本棚を眺められます。
    </div>
    <div class="overflow-x-auto overscroll-x-contain rounded-sm bg-yslate-100 p-4 inset-shadow-sm sm:overflow-visible sm:p-6">
      <SeriesPreview series={data.series} peekOnMobile />
    </div>
  {/if}

  <h3 class="text-2xl font-bold mt-8 mb-4 tracking-widest">活用例</h3>

  <div>opencoverの画像を活用したサービスを紹介します。</div>
  <!-- モバイルは 1 列、sm で 2 列、lg で 3 列 -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6 mt-6">
    <div>
      <a href="https://lib.honbaco.com/" target="_blank">
        <h4 class="text-base sm:text-lg font-bold mb-3">honbaco library</h4>
        <img
          src={honbacoLibraryImg}
          alt="honbaco library"
          class="w-full border border-yslate-300 rounded-sm hover:opacity-90 hover:outline-2 hover:-outline-offset-2 hover:outline-orange-400"
        />
      </a>
      <div class="text-sm sm:text-base leading-relaxed mt-3">
        図書館の蔵書を本棚を眺めるように検索・閲覧できるサービスです。
      </div>
    </div>
    <div>
      <h4 class="text-base sm:text-lg font-bold mb-3">honbaco</h4>
      <img
        src={honbacoImg}
        alt="honbaco"
        class="w-full border border-yslate-300 rounded-sm hover:opacity-90 hover:outline-2 hover:-outline-offset-2 hover:outline-orange-400"
      />
      <div class="text-sm sm:text-base leading-relaxed mt-3">
        利用者が本棚を作成し共有できるサービスを開発中です。
      </div>
    </div>
    <div>
      <h4 class="text-base sm:text-lg font-bold mb-3">opencover 3D Viewer</h4>
      <img
        src={opencover3dViewerImg}
        alt="opencover 3D Viewer"
        class="w-full border border-yslate-300 rounded-sm hover:opacity-90 hover:outline-2 hover:-outline-offset-2 hover:outline-orange-400"
      />
      <div class="text-sm sm:text-base leading-relaxed mt-3">
        立体的な本棚を閲覧できるサービスです。
      </div>
    </div>
  </div>

  {#if shopItems.length > 0}
    <h3 class="text-2xl font-bold mt-8 mb-4 tracking-widest">ショップ</h3>

    <div>
      読書や本の整理に役立つアイテムを紹介します。
      <span class="text-xs text-gray-500">{AD_NOTICE}</span>
    </div>
    <!-- 商品は src/lib/shopItems.json で管理する。画像は static/shop に置く -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-x-4 lg:gap-x-8 gap-y-6 mt-6">
      {#each shopItems as { asin, name, image } (asin)}
        <a href="/goto/amazon/{asin}" target="_blank" rel="sponsored noopener" class="group">
          <img
            src={image}
            alt=""
            loading="lazy"
            class="w-full aspect-square object-contain bg-white border border-yslate-300 rounded-sm group-hover:opacity-90 group-hover:outline-2 group-hover:-outline-offset-2 group-hover:outline-orange-400"
          />
          <h4 class="text-sm lg:text-base font-bold mt-3">{name}</h4>
          <div class="text-xs sm:text-sm text-gray-500 mt-1">Amazonで見る</div>
        </a>
      {/each}
    </div>
  {/if}
</div>
