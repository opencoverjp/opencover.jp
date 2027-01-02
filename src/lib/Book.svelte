<script>
  import { Book3D } from "@opencoverjp/honbaco-ui/book3d";
  import CoverPlaceholder from "./CoverPlaceholder.svelte";
  import SpinePlaceholder from "./SpinePlaceholder.svelte";
  import { fetchBib } from "./bib";
  import {
    fetchCover,
    fetchStyle,
    generatedFrontSrc,
    opencoverSource,
    preloadBook,
    spineSrc,
    whenIdle,
  } from "./cover";
  import { untrack } from "svelte";

  // 立体の描画(角度・重なり・回転の動き)は honbaco-ui の Book3D に任せ、ここでは画像・出典・リンクを扱う。
  // tilt: 表紙を表示するときの斜めの角度(度)
  // overlap: 表紙表示のとき、表紙側の隣(右綴じは左隣、左綴じは右隣)の本の後ろに表紙を潜り込ませる割合(0〜1、見かけの表紙幅に対する比)
  // showCredit: 表紙の出典を本の下に表示するか(false のときは onsource で親に渡して、親が表示する)
  // onsource: 表示中の表紙の出典 { name, link }(表紙を表示していないときは null)を親に知らせる
  // spineShadow: 背表紙のみの表示で、本ごとに影をつけるか。並んだ本の影が隣に重ならないよう、
  //   親が並び全体に影をつける場合は false にする(表紙表示のときは常に本ごとの影)
  const {
    book,
    tabindex,
    scale = 2.5,
    tilt = 40,
    overlap = 0,
    showCredit = true,
    onsource = undefined,
    spineShadow = true,
    // 背のある側(表紙から見て)。right = 右綴じ、left = 左綴じ
    bindingSide = 'right',
  } = $props();

  // scaleの初期値のみを取得して警告を抑制
  let height = $state(173 * untrack(() => scale));

  let isbn = $derived(book?.isbn);
  let showFront = $derived(!!book.displaySides?.includes("front"));

  // ---- 背表紙 ----
  // 画像は実寸比(約 5px/mm、新書で高さ 865px)で生成されている。全冊に同じ倍率を掛けて、
  // 判型ごとの高さ・厚みの違いをそのまま出す(新書が 400px になる倍率)
  const SPINE_SCALE = 400 / 865;
  // 画像の実寸(読み込み前・失敗時は新書サイズで仮置き)
  const DEFAULT_SPINE = { width: 65, height: 865 };
  let spineSize = $state.raw(DEFAULT_SPINE);
  $effect(() => {
    spineSize = DEFAULT_SPINE;
    if (!isbn) return;
    const img = new Image();
    const apply = () => {
      if (img.naturalHeight > 0) {
        spineSize = { width: img.naturalWidth, height: img.naturalHeight };
      }
    };
    img.onload = apply;
    img.src = spineSrc(isbn);
    // キャッシュ済みだと onload が発火しないことがあるため即時チェック
    if (img.complete) apply();
    return () => {
      img.onload = null;
    };
  });
  let bookHeight = $derived(Math.round(spineSize.height * SPINE_SCALE));
  let thickness = $derived(spineSize.width * SPINE_SCALE);

  // ---- 表紙 ----
  // 取得した表紙 { isbn, imageUrl, source }。取得結果は cover.ts で共有しているので、先読み済みならすぐに決まる。
  // 背表紙に戻したあとも残す(戻る回転の間は表紙がまだ見えている)
  let loadedCover = $state.raw(null);
  let cover = $derived(loadedCover?.isbn === isbn ? loadedCover : null);
  $effect(() => {
    const target = isbn;
    if (!target || !showFront || untrack(() => cover)) return;
    let cancelled = false;
    fetchCover(target).then((c) => {
      if (!cancelled) loadedCover = { ...c, isbn: target };
    });
    return () => {
      cancelled = true;
    };
  });
  // 外部書影が読み込めなければ、自前生成の表紙に切り替える(出典も変わる)
  function handleFrontError() {
    const imageUrl = generatedFrontSrc(isbn);
    if (cover?.imageUrl !== imageUrl) {
      loadedCover = { isbn, imageUrl, source: opencoverSource(isbn) };
    }
  }
  let frontSource = $derived(showFront ? (cover?.source ?? null) : null);
  $effect(() => {
    onsource?.(frontSource);
  });

  // 読み上げ用の書名
  let bib = $state.raw(null);
  $effect(() => {
    bib = null;
    const target = isbn;
    if (!target || book.book?.title) return;
    let cancelled = false;
    fetchBib(target).then((b) => {
      if (!cancelled) bib = b;
    });
    return () => {
      cancelled = true;
    };
  });
  let title = $derived(book.book?.title ?? bib?.title ?? "本");

  // book.isbnが変更されたときに高さを更新(取得結果は cover.ts で共有)。
  // ISBN が切り替わったら、古いレスポンスで高さを上書きしないようにする
  $effect(() => {
    const currentScale = scale;
    if (!isbn) return;
    let cancelled = false;
    fetchStyle(isbn).then((style) => {
      if (!cancelled && style) height = style.height * currentScale;
    });
    return () => {
      cancelled = true;
    };
  });

  // 背表紙だけを表示している間に、表紙(JSON と画像)を空き時間に先読みしておく。
  // 「表紙を表示」に切り替えたときに、すぐ表紙が出るようにする
  $effect(() => {
    if (!isbn || showFront) return;
    const target = isbn;
    return whenIdle(() => preloadBook(target, { front: true }));
  });

  function handleBookClick(event) {
    event.preventDefault();
    event.stopPropagation();
    window.open(`/goto/amazon/${isbn}`, "_blank");
  }

  // 背表紙の見かけの幅。出典を表紙の背表紙側の端(右綴じは右端、左綴じは左端)に揃えるのに使う
  let spineVisibleWidth = $derived(thickness * Math.sin((tilt * Math.PI) / 180));
  let creditPosition = $derived(`${bindingSide}: ${spineVisibleWidth}px`);
</script>

<div class="relative" style="--book3d-focus-color: var(--color-yslate-400)">
  <div
    class="flex items-end transition-all duration-300 ease-in-out"
    style="height: {height}px;"
  >
    <Book3D
      spineSrc={isbn ? spineSrc(isbn) : null}
      frontSrc={cover?.imageUrl}
      frontReferrerPolicy="no-referrer"
      onfronterror={handleFrontError}
      height={bookHeight}
      {thickness}
      turn={showFront ? 1 : 0}
      {tilt}
      {overlap}
      {bindingSide}
      shadow={showFront || spineShadow}
      alt={title}
      onclick={handleBookClick}
      {tabindex}
      class={`hover:brightness-105 ${showFront ? "" : "hover:ring hover:ring-yslate-400"}`}
    >
      <!-- 画像の読み込み中は、書誌データからタイトル・著者を描いたプレースホルダを出す -->
      {#snippet spinePlaceholder()}
        <SpinePlaceholder {isbn} />
      {/snippet}
      {#snippet frontPlaceholder()}
        <CoverPlaceholder {isbn} />
      {/snippet}
    </Book3D>
  </div>

  <!-- 出典: 表紙の真下(棚板の上)に、表紙の背表紙側の端に揃えて重ねる。レイアウトを押し上げないよう absolute -->
  {#if showCredit && frontSource}
    {#if frontSource.link}
      <a
        href={frontSource.link}
        target="_blank"
        rel="noopener noreferrer"
        class="absolute top-full mt-1 text-xs text-yslate-700 hover:text-yslate-900 hover:underline whitespace-nowrap"
        style={creditPosition}
      >
        {frontSource.name}
      </a>
    {:else}
      <span
        class="absolute top-full mt-1 text-xs text-yslate-700 whitespace-nowrap"
        style={creditPosition}
      >
        {frontSource.name}
      </span>
    {/if}
  {/if}
</div>
