<script lang="ts">
  import {
    hhiesCategory,
    hhiesCategoryText,
    hhiesScoreColor,
    hhiesScoreText
  } from '#lib/engine/utils.js';

  let {
    score,
    provisional = false
  }: {
    score: number | null;
    provisional?: boolean;
  } = $props();

  const colorClass = $derived(hhiesScoreColor(score));
  const label = $derived(
    `HHIE-S ${hhiesScoreText(score, provisional)} - ${hhiesCategoryText(hhiesCategory(score), provisional)}`
  );
</script>

<span class="inline-block rounded-full border px-4 py-1.5 text-sm font-bold {colorClass}">
  {label}
</span>
