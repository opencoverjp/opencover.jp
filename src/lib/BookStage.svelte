<script lang="ts">
  import { Book3DPreview, fetchCoverSource, fetchCoverUrl, type Binding, type CoverSource } from "@opencoverjp/honbaco-ui";

  // 本を 3D で置く舞台。大きさは class で決め、本はその枠いっぱいに描く(ドラッグで回せる)。
  // 表紙は外部の書影があればそれを使い、提供元へのリンクを左下に出す
  interface Props {
    isbn: string;
    title?: string;
    /** 背のある側。left は左綴じ(横書き) */
    bindingSide?: "right" | "left";
    /** 製本種別。null は不明(ソフトカバーとして描く) */
    binding?: Binding | null;
    class?: string;
  }
  const { isbn, title = "", bindingSide = "right", binding = null, class: className = "" }: Props = $props();

  let width = $state(0);
  let height = $state(0);

  // isbn も持っておき、別の本に移ったときに前の本の表紙を出さない
  let loaded = $state.raw<{ isbn: string; url: string | null; source: CoverSource | null } | null>(null);
  const cover = $derived(loaded?.isbn === isbn ? loaded : null);

  $effect(() => {
    const target = isbn;
    const book = { isbn, title };
    let cancelled = false;
    Promise.all([fetchCoverUrl(book), fetchCoverSource(book)]).then(([url, source]) => {
      if (cancelled) return;
      // 外部の書影が無い本には opencover の生成画像の URL が返る。Book3DPreview が自分で出すので渡さない
      const generated = source?.name === "opencover";
      loaded = { isbn: target, url: generated ? null : url, source };
    });
    return () => {
      cancelled = true;
    };
  });
</script>

<div class={["relative overflow-hidden bg-yslate-50", className]} bind:clientWidth={width} bind:clientHeight={height}>
  {#if width && height}
    <!-- 絶対配置にして、本の大きさが枠の大きさに影響しないようにする -->
    <div class="absolute inset-0">
      <Book3DPreview
        id="isbn/{isbn}"
        frontSrc={cover?.url}
        onfronterror={() => (loaded = { isbn, url: null, source: null })}
        {width}
        {height}
        color="var(--color-yslate-50)"
        {bindingSide}
        {binding}
        alt={title}
      />
    </div>
  {/if}
  {#if cover?.source}
    <div class="absolute bottom-1.5 left-2 text-[10px] leading-none text-gray-500">
      {#if cover.source.link}
        <a href={cover.source.link} target="_blank" rel="noopener" class="hover:text-gray-800">{cover.source.name}</a>
      {:else}
        {cover.source.name}
      {/if}
    </div>
  {/if}
</div>
