<script lang="ts">
  import isbn3 from "isbn3";
  import type { Binding } from "@opencoverjp/honbaco-ui";
  import BookStage from "#lib/BookStage.svelte";
  import { AD_NOTICE, shopLinks } from "#lib/shopLinks.ts";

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

  interface Props {
    /** { isbn, book: 書誌 } */
    book: any;
    /** 何冊目か。0 なら札を出さない */
    index?: number;
    /** 書名の見出しの段。本 1 冊のページでは 1 にする */
    headingLevel?: number;
    /** 背のある側。未登録なら右 */
    bindingSide?: "right" | "left";
    /** 製本種別 */
    binding?: Binding | null;
    /** ドラッグで本を回せるか。横のスワイプでカードを送るときは false にする */
    turnable?: boolean;
    /** 3D の本を描くか。カードを並べるとき、見えないカードでは false にする */
    active?: boolean;
  }
  const {
    book,
    index = 0,
    headingLevel = 3,
    bindingSide = "right",
    binding = null,
    turnable = true,
    active = true,
  }: Props = $props();

  const hyphenedIsbn = $derived(
    isbn3.parse(book.book?.isbn)?.isValid ? isbn3.parse(book.book?.isbn)?.isbn13h : "");

</script>

<!-- 本の舞台はカードの縁まで広げる。幅が狭いときは上、広いときは左に置く。
     背景は上が明るく下が暗いグラデーション。高さは Bookshelf(h-[500px])に揃え、内容が多いときだけ伸ばす -->
<section class="relative mb-4 flex flex-col min-h-[500px] border-2 border-yslate-600 bg-linear-to-b from-yslate-50 to-yslate-200 rounded overflow-hidden lg:flex-row">
  {#if index > 0}
    <!-- 左上の角にぴったり浮かべる(舞台の上に重なる) -->
    <div class="absolute top-0 left-0 z-10 px-4 py-2 text-sm bg-yslate-600 text-white rounded-br">{index}冊目</div>
  {/if}
  <BookStage
    isbn={book.isbn}
    title={book.book?.title}
    author={book.book?.author}
    seriesTitle={book.book?.label}
    {bindingSide}
    {binding}
    {turnable}
    {active}
    class="h-80 shrink-0 border-yslate-600 max-lg:border-b-2 lg:h-auto lg:w-[44%] lg:border-r-2"
  />
  <div class="flex min-w-0 flex-1 p-6">
    <!-- 書誌情報を上端、リンクを下端に揃える -->
    <div class="min-w-0 flex-1 flex flex-col justify-between gap-6">
    <div>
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
