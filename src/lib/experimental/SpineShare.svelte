<!--
  【試験実装】背表紙の画像を複数枚、OS の共有メニュー(Web Share API)で渡す。
  X などのアプリに、本棚の背表紙を 1 冊 1 枚の画像として添付できるか試すためのもの。

  消すとき:
    1. このファイルを削除する
    2. `EXPERIMENT(spine-share)` で検索し、印の付いた行を消す
       (ShareButtons.svelte と、それを使っている各ページ)
-->
<script lang="ts">
  import { Images } from "@lucide/svelte";
  import { spineSrc } from "../cover";

  // isbns: 本棚の ISBN(並び順のまま)
  // active: 共有ダイアログが開いているか。開いたときに画像を取っておく
  let {
    isbns,
    text = "",
    url,
    active = false,
    class: className = "",
  }: {
    isbns: string[];
    text?: string;
    url: string;
    active?: boolean;
    class?: string;
  } = $props();

  // 1 回の投稿に添付できる画像の上限(X は 20 枚)
  const MAX_FILES = 20;

  let canNativeShare = $state(false);
  $effect(() => {
    canNativeShare = typeof navigator.share === "function";
  });

  // 共有メニューはクリックから時間が空くと開けない(特に Safari)ので、
  // ダイアログを開いたときに画像を取っておく
  let files = $state<File[]>([]);
  let loading = $state(false);
  let filesFor = "";

  $effect(() => {
    if (!active || !canNativeShare) return;
    const targets = isbns.slice(0, MAX_FILES);
    const key = targets.join(",");
    if (!key || filesFor === key) return;
    filesFor = key;
    files = [];
    loading = true;
    Promise.allSettled(targets.map(toPngFile)).then((results) => {
      // 取得中に本棚が変わっていたら捨てる
      if (filesFor !== key) return;
      // 取れなかった分は飛ばし、取れた分だけを本棚の順で使う
      files = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
      loading = false;
      // 1 枚も取れなかったら、次に開いたときに取り直す
      if (files.length === 0) filesFor = "";
    });
  });

  // 背表紙は WebP。受け取るアプリによっては WebP を扱えないことがあるので PNG に変換する
  async function toPngFile(isbn: string): Promise<File> {
    const response = await fetch(spineSrc(isbn));
    if (!response.ok) throw new Error(`${response.status}`);
    const bitmap = await createImageBitmap(await response.blob());
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0);
    bitmap.close();
    const png = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png"),
    );
    return new File([png], `opencover-spine-${isbn}.png`, { type: "image/png" });
  }

  let canShareFiles = $derived(
    files.length > 0 && (navigator.canShare?.({ files }) ?? false),
  );

  async function share() {
    if (!canShareFiles) return;
    try {
      await navigator.share({ title: text, text, url, files });
    } catch {
      // キャンセルされたとき(AbortError)などは何もしない
    }
  }
</script>

{#if canNativeShare}
  <li class="shrink-0">
    <button
      type="button"
      class="group w-16 flex flex-col items-center gap-1.5 rounded-lg enabled:cursor-pointer disabled:opacity-40 {className}"
      onclick={share}
      disabled={!canShareFiles}
      title={`背表紙の画像(${Math.min(isbns.length, MAX_FILES)}枚)をアプリで共有(試験中)`}
    >
      <span
        class="size-14 flex items-center justify-center rounded-full bg-yslate-100 group-enabled:group-hover:bg-yslate-200 transition-colors"
      >
        <Images class="size-7 text-yslate-700" />
      </span>
      <span class="text-xs text-yslate-700">{loading ? "準備中…" : "背表紙"}</span>
    </button>
  </li>
{/if}
