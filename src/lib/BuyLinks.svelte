<script lang="ts">
  import { AD_NOTICE, shopLinks } from "./shopLinks";

  /** 書架の「本の詳細」に出す購入リンク(アフィリエイトを含む)。 */
  let { isbn }: { isbn: string } = $props();
</script>

<div class="flex flex-wrap items-center gap-2 text-xs">
  <span class="text-sm font-semibold text-yslate-800">買う</span>
  {#each shopLinks as { name, label, affiliate } (name)}
    <a
      href="/goto/{name}/{isbn}"
      target="_blank"
      rel={affiliate ? "sponsored noopener" : "noopener"}
      class="px-2 py-1 border border-yslate-700 rounded bg-white hover:bg-orange-100"
      >{label}</a
    >
  {/each}
  <span class="text-gray-500">{AD_NOTICE}</span>
  <a
    href="/shelf/isbn/{isbn}"
    target="_blank"
    class="ml-auto underline underline-offset-2 hover:no-underline">図書館で探す・記録する</a
  >
</div>
