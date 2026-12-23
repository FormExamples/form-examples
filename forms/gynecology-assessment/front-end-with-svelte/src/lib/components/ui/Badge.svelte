<script lang="ts">
  import { categoryColor, categoryText, scoreText } from '#lib/engine/utils.js';

  let {
    score,
    partialScore,
    category,
    provisional = false
  }: {
    score: number | null;
    partialScore: number;
    category: string;
    provisional?: boolean;
  } = $props();
</script>

<span
  class="inline-block rounded-full border px-4 py-1.5 text-sm font-bold {categoryColor(category)}"
>
  Symptom Score {scoreText(score, partialScore)} - {categoryText(category, provisional)}
</span>
