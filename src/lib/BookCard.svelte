<script lang="ts">
  import isbn3 from "isbn3";
  import { MediaQuery } from "svelte/reactivity";
  import { BookCover, fetchCoverSource, type CoverSource } from "@opencoverjp/honbaco-ui";
  import BookSpine from "#lib/BookSpine.svelte";
  import { AD_NOTICE, shopLinks } from "#lib/shopLinks.ts";

  // 背表紙は Bookshelf(新書で高さ 400px)の 2 倍の大きさで表示し、カードの下端で切り取る。
  // モバイル(Tailwind の md 未満)ではその 75% にする
  const SPINE_SCALE = (2 * 400) / 865;
  const isMobile = new MediaQuery("max-width: 767.98px");
  const spineScale = $derived(isMobile.current ? SPINE_SCALE * 0.75 : SPINE_SCALE);
  // 背表紙の列の幅(背表紙の実際の幅に合わせる。読み込み前は新書の幅相当)
  let spineWidth = $state(76);

  const links: { name: string; label: string; sites: { name: string; label: string; affiliate?: boolean }[] }[] = [
    {
      name: "buy",
      label: "買う",
      sites: shopLinks,
    },
    {
      name: "search",
      label: "探す",
      sites: [
        { name: "calil", label: "図書館 (カーリル)" },
        { name: "cinii", label: "大学図書館 (CiNii)" },
      ],
    },
    {
      name: "record",
      label: "記録する",
      sites: [
        { name: "bookmeter", label: "読書メーター" },
        { name: "booklog", label: "ブクログ" },
        { name: "googlebooks", label: "Google ブックス" },
      ],
    },
  ];

  // headingLevel: 書名の見出しの段。本 1 冊のページでは 1 にする
  // cover: 表紙も出す。書架で開く「本の詳細」(honbaco-ui の BookModal)と同じ画像
  const {book, index, headingLevel = 3, cover = false} = $props();

  // 表紙の出典。書影の提供元へのリンクを画像の下に出す
  let coverSource = $state.raw<CoverSource | null>(null);
  $effect(() => {
    if (!cover) return;
    const target = book.book;
    coverSource = null;
    fetchCoverSource(target).then((source) => {
      if (book.book === target) coverSource = source;
    });
  });

  const hyphenedIsbn = $derived(
    isbn3.parse(book.book?.isbn)?.isValid ? isbn3.parse(book.book?.isbn)?.isbn13h : "");

</script>

<!-- 枠の大きさは決まっているので、画像が届いても周りは動かない -->
{#snippet front(width: string, height: string)}
  <BookCover book={book.book} side="front" {width} {height} />
  <div class="mt-2 h-4 text-center text-xs text-gray-500">
    {#if coverSource?.link}
      <a href={coverSource.link} target="_blank" rel="noopener" class="hover:text-gray-800">{coverSource.name}</a>
    {:else}
      {coverSource?.name}
    {/if}
  </div>
{/snippet}

<!-- 背景は上が明るく下が暗いグラデーション。
     高さは Bookshelf(h-[500px])に揃え、内容が多いときだけ伸ばす -->
<section class="relative mb-4 flex flex-col min-h-[500px] border-2 border-yslate-600 bg-linear-to-b from-yslate-50 to-yslate-200 p-6 rounded overflow-hidden">
  {#if index > 0}
    <!-- 左上の角にぴったり浮かべる(背表紙の上に重なる) -->
    <div class="absolute top-0 left-0 z-10 px-4 py-2 text-sm bg-yslate-600 text-white rounded-br">{index}冊目</div>
  {/if}
  <!-- 背表紙 | コンテンツ -->
  <div class="flex flex-1 gap-6">
    <!-- 背表紙：高さはコンテンツに合わせて伸び、カードの下端(padding を打ち消して枠線まで)で
         カード(overflow-hidden)に切り取られる。列では切り取らないので、左右に大きめの影が見える。
         背表紙自体は絶対配置にして、列の高さに影響させない。
         左上に「n冊目」(高さ 36px)が出るときは、重ならないよう padding 24px + mt-8 32px = 56px まで下げる -->
    <div
      class={["relative shrink-0 -mb-6 mx-2", { "mt-8": index > 0 }]}
      style:width="{spineWidth}px"
      aria-hidden="true"
    >
      <div
        class="absolute top-0 left-0 w-max shadow-[0_6px_28px_rgb(0_0_0/0.35)]"
        bind:clientWidth={spineWidth}
      >
        <BookSpine isbn={book.isbn} scale={spineScale} />
      </div>
    </div>

    {#if cover}
      <div class="hidden shrink-0 lg:block">{@render front("12rem", "17rem")}</div>
    {/if}

    <!-- 書誌情報を上端、リンクを下端に揃える -->
    <div class="min-w-0 flex-1 flex flex-col justify-between gap-6">
    <div>
    {#if cover}
      <div class="mb-4 w-max lg:hidden">{@render front("7rem", "10rem")}</div>
    {/if}
    <svelte:element this={`h${headingLevel}`} class="book-title flex items-center gap-2 text-xl font-bold">
    <span>
      {book.book?.title}{book.book?.subtitle
        ? `──${book.book?.subtitle}`
        : ""}
    </span>
  </svelte:element>

  <div class="my-3">
    {book.book?.author}
  </div>
  <div class="my-3">
    {book.book?.label}　{book.book?.publisher}
  </div>
  <div class="mt-3 text-xs md:text-sm font-mono">
    ISBN: {hyphenedIsbn}
  </div>
  </div>

  <div class="pt-4 border-t border-yslate-300">
    <div class="flex flex-col gap-3">
      {#each links as { name, label, sites }}
        <div class="flex items-start gap-2">
          <!-- ボタンと同じ py-1 + 枠線分をあけて、1 行目のボタンの文字と高さを揃える -->
          <div class="shrink-0 whitespace-nowrap py-1 border-y border-transparent text-sm font-semibold text-yslate-800">
            {label}
          </div>
          <div class="flex flex-wrap gap-2">
            {#each sites as { name, label, affiliate }}
              <a
                href={`/goto/${name}/${book.book?.isbn}`}
                target="_blank"
                rel={affiliate ? "sponsored noopener" : "noopener"}
                class="px-2 py-1 text-xs md:text-sm border border-gray-300 rounded bg-white/70 hover:bg-white"
                >{label}</a
              >
            {/each}
            {#if sites.some((site) => site.affiliate)}
              <span class="py-1 text-xs text-gray-500">{AD_NOTICE}</span>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  </div>
    </div>
  </div>
</section>
