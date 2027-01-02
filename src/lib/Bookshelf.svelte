<script>
  import { untrack } from "svelte";
  import { fromAction } from "svelte/attachments";
  import isbn3 from "isbn3";
  import { CircleAlert, ChevronRight } from "@lucide/svelte";
  import { pointerTilt } from "@opencoverjp/honbaco-ui/book3d";
  import Book from "./Book.svelte";
  import { fetchBib } from "./bib";
  import { arrangeBooks } from "./shelfLayout";

  // showCredits: 表紙の出典を各本の下に表示するか。false のときは credits(bindable)で親に渡す
  let {
    // 表示する本。切り替わったときは、表示中の本(下の books)を短くフェードアウトしてから入れ替える
    books: incomingBooks = [],
    bgColor = '#cccccc',
    link = '',
    linkLabel = '本棚ページ',
    // 本が 1 冊もないときに表示するメッセージ
    emptyMessage = '本がありません',
    showCredits = true,
    // frontToggle: 左上に「表紙を表示」チェックボックスを出す。
    //   true のときは各本の displaySides を使わず、チェックの状態で「背表紙のみ / 表紙と背表紙」を切り替える
    frontToggle = false,
    // showFront: 「表紙を表示」の状態(bindable。初期値の指定や、親での参照に使う)
    showFront = $bindable(false),
    // controls: 「表紙を表示」の横に浮かべて表示する、追加の操作（スニペット）
    controls = undefined,
    // bottomControls: 右下に浮かべて表示する操作（スニペット）。ホバー・フォーカス中だけ出す
    //   （ホバーできないタッチ端末では常に出す）
    bottomControls = undefined,
    credits = $bindable([]),
  } = $props();

  // 実際に並べる本。frontToggle のときは、チェックの状態で表示する面を決める
  let shownBooks = $derived(
    frontToggle
      ? books.map((book) => ({
          ...book,
          displaySides: ['spine', ...(showFront ? ['front'] : [])],
        }))
      : books,
  );

  // 各本の表紙の出典(本の並び順)。表紙を表示していない本は null
  let sources = $state([]);
  // 冊数が減ったら、不要になった出典を捨てる
  $effect(() => {
    const length = books.length;
    untrack(() => {
      if (sources.length > length) sources.length = length;
    });
  });
  $effect(() => {
    // 各出典に、どの本(isbn)の表紙かを添える
    credits = books
      .map((book, i) => (sources[i] ? { ...sources[i], isbn: book.isbn } : null))
      .filter(Boolean);
  });
  // 背表紙のみの並びでは、本ごとではなく並び全体に影(drop-shadow)をつける。
  // 並び全体の輪郭に沿った 1 つの影になるので、本の影が隣の背表紙に重ならない。
  // 表紙表示のときは重なった表紙の前後を見せるため、本ごとの影にする
  // ---- 本の切り替え時のフェード ----
  // 並ぶ本(ISBN の並び)が変わったら、今の本を FADE_MS かけて消してから入れ替え、FADE_MS かけて出す。
  // 同じ ISBN の並びのまま中身だけ変わったとき(表示する面など)は、フェードせずにすぐ反映する
  const FADE_MS = 250;
  const keyOf = (list) => list.map((book) => book?.isbn ?? '').join(',');
  // 実際に表示している本
  let books = $state.raw(untrack(() => incomingBooks));
  // true の間はフェードアウト中(透明)
  let fading = $state(false);
  $effect(() => {
    const next = incomingBooks;
    const current = untrack(() => books);
    // 同じ並び・最初の表示・動きを減らす設定では、すぐ入れ替える
    if (keyOf(next) === keyOf(current) || current.length === 0 || untrack(() => reduceMotion)) {
      books = next;
      fading = false;
      return;
    }
    fading = true;
    const timer = setTimeout(() => {
      books = next;
      fading = false;
    }, FADE_MS);
    // フェード中にさらに切り替わったら、タイマーを掛け直す(フェードアウトは続けたまま)
    return () => clearTimeout(timer);
  });

  // ---- 綴じ方向 ----
  // 書誌(book.book)の付いた本はその値を、ISBN だけの本は書誌を取得して使う(取得結果は bib.ts で共有)。
  // 分かるまでと、登録の無い本は右綴じにする
  let fetchedSides = $state({});
  $effect(() => {
    for (const { isbn, book } of incomingBooks) {
      if (!isbn || book) continue;
      fetchBib(isbn).then((bib) => {
        if (bib?.bindingSide) fetchedSides[isbn] = bib.bindingSide;
      });
    }
  });
  let sides = $derived(
    books.map(({ isbn, book }) =>
      (book ? book.bindingSide : fetchedSides[isbn]) === 'left' ? 'left' : 'right',
    ),
  );
  let arrangement = $derived(arrangeBooks(sides));

  let anyFront = $derived(shownBooks.some((book) => book.displaySides?.includes('front')));

  // 表紙表示の本を、枠の中のマウスの位置に応じて少しだけ回す(見る人が左右に動いたように見せる)。
  // マウスが右にあるほど右から見た形(右綴じなら背表紙が広く、表紙が狭く)になる。
  // 背表紙のみの表示と、タッチ操作・動きを減らす設定では回さない(pointerTilt・Book3D が判定する)
  const TILT_RANGE = 8; // 枠の左端・右端で変える角度(度)
  let reduceMotion = $state(false);
  $effect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    reduceMotion = query.matches;
    const onchange = () => (reduceMotion = query.matches);
    query.addEventListener('change', onchange);
    return () => query.removeEventListener('change', onchange);
  });
  let validIsbn = $derived(books.every((book) => isbn3.parse(book?.isbn)?.isValid ?? false));
  // 本の並びが枠に収まらないとき(表紙付きで複数冊など)は、下端中央を基準に全体を縮小する。
  // transform はレイアウト幅を変えないので、縮小前の幅(offsetWidth)で比を計算できる
  let areaWidth = $state(0);
  let rowWidth = $state(0);
  // 棚の奥行き(側板・天板・棚板の見かけの幅, px)
  const DEPTH = 40;
  // clientWidth は左右の padding(側板の幅 + 8px)を含むので差し引く
  let contentWidth = $derived(areaWidth - 2 * (DEPTH + 8));
  let fitScale = $derived(
    contentWidth > 0 && rowWidth > contentWidth ? contentWidth / rowWidth : 1,
  );

  let linkTarget = $derived(link?.startsWith('/') && !link?.startsWith('/goto') ? '_self' : '_blank');

  // d3.color(hex).darker(k) 相当: RGBを 0.7^k 倍する
  function darken(hex, k) {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const num = parseInt(h, 16);
    const f = Math.pow(0.7, k);
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
    return `rgb(${clamp((num >> 16) & 255)}, ${clamp((num >> 8) & 255)}, ${clamp(num & 255)})`;
  }

  // 背景色はインスタンスごとに要素の style で持つ（documentElement に書くと複数インスタンスで干渉する）
  let frameStyle = $derived(
    `--top-color: ${bgColor}; --bottom-color: ${darken(bgColor, 0.5)}; ` +
    `--hovering-top-color: ${darken(bgColor, 0.5)}; --hovering-bottom-color: ${darken(bgColor, 1)};`
  );
</script>

<!--
  リンクとボタン（Book）を入れ子にしないよう、背景全体を覆うリンクを兄弟要素として置き、
  その上にコンテンツを重ねる。コンテンツは pointer-events-none にして、本（ボタン）だけクリックを受ける。
-->
<div
  class="book-frame group relative flex-1 min-w-0 flex justify-center overflow-hidden h-[500px]"
  style={frameStyle}
  style:--depth="{DEPTH}px"
  role="presentation"
  {@attach fromAction(pointerTilt, () => ({ range: TILT_RANGE, disabled: !anyFront }))}
>
  {#if link}
    <a
      href={link}
      target={linkTarget}
      class="peer absolute inset-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-yslate-400"
      aria-label={linkLabel}
    ></a>
    <!-- 背景(リンク)にホバー・フォーカスしている間だけ、右上にリンク先を表示する(本の上では出さない) -->
    <div
      class="absolute top-3 right-3 z-30 flex items-center gap-1 pl-2 pr-3 py-1.5 rounded bg-white shadow-md text-sm text-yslate-800 pointer-events-none opacity-0 transition-opacity peer-hover:opacity-100 peer-focus-visible:opacity-100"
      aria-hidden="true"
    >
      <ChevronRight class="size-4 shrink-0" />
      {linkLabel}
    </div>
  {/if}

  <!-- 箱型の棚の陰影：天板(暗)・左右の側板(やや暗)・棚板(明)を台形で描き、奥の背板を囲む。
       半透明の白黒を重ねるだけなので、背景色の変化とグレインはそのまま透ける -->
  <div class="shelf-top" aria-hidden="true"></div>
  <div class="shelf-left" aria-hidden="true"></div>
  <div class="shelf-right" aria-hidden="true"></div>
  <div class="shelf-floor" aria-hidden="true"></div>

  {#if (frontToggle && books.length > 0) || controls}
    <!-- 本や背景のリンクより手前に出す -->
    <div class="absolute top-3 left-3 z-30 flex items-center gap-2">
      {#if frontToggle && books.length > 0}
        <label
          class="flex items-center gap-2 px-3 py-1.5 rounded bg-white shadow-md text-sm text-yslate-800 cursor-pointer"
        >
          <input
            type="checkbox"
            bind:checked={showFront}
            class="accent-yslate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yslate-400"
          />
          表紙を表示
        </label>
      {/if}
      {@render controls?.()}
    </div>
  {/if}

  {#if bottomControls}
    <!-- 本棚にホバーしている間（またはキーボードでフォーカスしている間）だけ表示する。
         タッチ端末（hover: none）ではホバーできないので常に表示する -->
    <div
      class="absolute bottom-3 right-3 z-30 flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100"
    >
      {@render bottomControls()}
    </div>
  {/if}

  <!-- 本の並び(とメッセージ)。切り替え時にここだけをフェードする(棚と背景はそのまま)。
       背景のリンクを覆うので pointer-events-none にし、本の並びだけ pointer-events-auto でクリックを受ける -->
  <div
    class={[
      "relative pointer-events-none flex-1 min-w-0 self-stretch flex justify-center transition-opacity ease-in-out",
      validIsbn && books.length > 0 ? "items-end" : "items-center",
      { "opacity-0": fading },
    ]}
    style:transition-duration="{FADE_MS}ms"
  >
  {#if !validIsbn}
    <div class="relative pointer-events-none text-yslate-800 text-sm flex items-center gap-2">
      <CircleAlert class="inline-block" />ISBNが正しくないようです
    </div>
  {:else if books.length > 0}
    <!-- 本は棚板の上(奥行きの中ほど)に立てる。棚板の見かけの奥行きはスクロールで変わるので、本もそれに乗って上下する -->
    <div
      class="relative pointer-events-none w-full h-full flex flex-col items-center justify-end"
      style:padding-top="{DEPTH + 16}px"
      style:padding-bottom="calc(var(--depth-bottom) * 0.55)"
    >
      <!-- 側板の内側に収める -->
      <div
        class="w-full flex justify-center overflow-x-clip"
        style:padding-inline="{DEPTH + 8}px"
        bind:clientWidth={areaWidth}
      >
        <div
          class="pointer-events-auto flex w-max shrink-0 items-end gap-0.5 origin-bottom {anyFront
            ? ''
            : 'drop-shadow-xl drop-shadow-black/50'}"
          style:transform={fitScale < 1 ? `scale(${fitScale})` : undefined}
          bind:offsetWidth={rowWidth}
        >
          <!-- 表紙表示で複数冊のときは、綴じ方向の同じ隣の本の後ろに、表紙の半分を重ねる(shelfLayout.ts) -->
          {#each shownBooks as book, i}
            <div class="relative" style:z-index={arrangement[i].zIndex}>
              <Book
                {book}
                overlap={arrangement[i].overlap}
                bindingSide={sides[i]}
                showCredit={showCredits}
                spineShadow={false}
                onsource={(s) => {
                  sources[i] = s;
                }}
              />
            </div>
          {/each}
        </div>
      </div>
    </div>
  {:else}
    <div class="relative pointer-events-none text-yslate-800 text-sm flex items-center gap-2">
      <CircleAlert class="inline-block" />{emptyMessage}
    </div>
  {/if}
  </div>
</div>

<style>
  /* 背景：色のグラデーションの上にグレイン(fractalNoise)のテクスチャ(--grain, app.css)を overlay で重ねる。
     色は --top-color / --bottom-color で変わり、テクスチャは共通 */
  .book-frame {
    background-image:
      var(--grain),
      linear-gradient(to bottom, var(--top-color), var(--bottom-color));
    background-blend-mode: overlay, normal;
  }

  /* 立体感：棚が画面のどこにあるかで、見る人の目の高さが変わったように見せる。
     棚が画面の下のほうにあるとき → 上から見下ろす：天板は細く明るく、棚板は広く見える。
     棚が画面の上のほうにあるとき → 下から見上げる：天板は広く暗く、棚板は細く見える。
     画面の中央で、どちらも --depth(40px)になる。
     CSS のスクロール連動アニメーション(view timeline)で動かす。対応していないブラウザと
     動きを減らす設定では、中央の見た目のまま動かさない。
     @property で型を登録して、値をなめらかに補間できるようにする */
  @property --depth-top {
    syntax: '<length>';
    inherits: true;
    initial-value: 40px;
  }
  @property --depth-bottom {
    syntax: '<length>';
    inherits: true;
    initial-value: 40px;
  }
  @property --shade-top {
    syntax: '<number>';
    inherits: true;
    initial-value: 0.26;
  }
  @property --shade-floor {
    syntax: '<number>';
    inherits: true;
    initial-value: 0.22;
  }
  @keyframes shelf-viewpoint {
    /* 画面の下端から入ってくるところ(上から見下ろす) */
    from {
      --depth-top: 28px;
      --depth-bottom: 52px;
      --shade-top: 0.2;
      --shade-floor: 0.28;
    }
    /* 画面の上端から出ていくところ(下から見上げる) */
    to {
      --depth-top: 52px;
      --depth-bottom: 28px;
      --shade-top: 0.32;
      --shade-floor: 0.16;
    }
  }
  @supports (animation-timeline: view()) {
    @media (prefers-reduced-motion: no-preference) {
      .book-frame {
        animation: shelf-viewpoint linear both;
        animation-timeline: view();
        /* 棚全体が画面に入っている間に変化させる(下端が画面の下端 → 上端が画面の上端) */
        animation-range: contain;
      }
    }
  }

  /* 棚の各面。--depth は側板の見かけの幅、--depth-top / --depth-bottom は天板・棚板の見かけの奥行き */
  .shelf-top,
  .shelf-left,
  .shelf-right,
  .shelf-floor {
    position: absolute;
    pointer-events: none;
  }
  .shelf-top {
    inset: 0 0 auto 0;
    height: var(--depth-top);
    clip-path: polygon(0 0, 100% 0, calc(100% - var(--depth)) 100%, var(--depth) 100%);
    background: rgb(0 0 0 / var(--shade-top));
  }
  .shelf-left {
    inset: 0 auto 0 0;
    width: var(--depth);
    clip-path: polygon(0 0, 100% var(--depth-top), 100% calc(100% - var(--depth-bottom)), 0 100%);
    background: rgb(0 0 0 / 0.14);
  }
  .shelf-right {
    inset: 0 0 0 auto;
    width: var(--depth);
    clip-path: polygon(0 var(--depth-top), 100% 0, 100% 100%, 0 calc(100% - var(--depth-bottom)));
    background: rgb(0 0 0 / 0.07);
  }
  .shelf-floor {
    inset: auto 0 0 0;
    height: var(--depth-bottom);
    clip-path: polygon(var(--depth) 0, calc(100% - var(--depth)) 0, 100% 100%, 0 100%);
    background: rgb(255 255 255 / var(--shade-floor));
  }
  .book-frame:hover {
    background-image:
      var(--grain),
      linear-gradient(to bottom, var(--hovering-top-color), var(--hovering-bottom-color));
  }
</style>
