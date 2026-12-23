<script lang="ts">
  import { psqiCategoryColor, psqiCategoryText, psqiScoreText } from '#lib/engine/utils.js';

  let {
    score,
    category,
    provisional = false,
    answeredPoints = 0
  }: {
    score: number | null;
    category: string;
    provisional?: boolean;
    answeredPoints?: number;
  } = $props();

  const colorClass = $derived(psqiCategoryColor(category));
  const label = $derived(
    `PSQI ${psqiScoreText(score, answeredPoints)} - ${psqiCategoryText(category, provisional)}`
  );
</script>

<span class="inline-block rounded-full border px-4 py-1.5 text-sm font-bold {colorClass}">
  {label}
</span>
