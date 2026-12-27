<script lang="ts">
  /** `93,000` のような表示用の数字。数字は 1 桁ずつカードにし、区切りはそのまま出す。 */
  let { value }: { value: string } = $props();
</script>

<!-- 1 桁ずつ読み上げられないよう、読み上げ用には元の文字列を渡す -->
<span class="sr-only">{value}</span>
<span class="inline-flex items-end gap-1 tabular-nums" aria-hidden="true">
  {#each value as char, i (i)}
    {#if /\d/.test(char)}
      <span
        class="inline-flex h-10 w-7 items-center justify-center rounded-md bg-linear-to-b from-white from-50% to-neutral-100 to-50% text-2xl leading-none text-black shadow-xs ring-1 ring-neutral-300 ring-inset sm:h-14 sm:w-10 sm:text-4xl"
      >
        {char}
      </span>
    {:else}
      <span class="text-xl leading-none sm:text-3xl">{char}</span>
    {/if}
  {/each}
</span>
