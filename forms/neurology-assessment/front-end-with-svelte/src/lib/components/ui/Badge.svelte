<script lang="ts">
  import { nihssScoreDisplay, nihssSeverityColor, nihssSeverityLabel } from '#lib/engine/utils.js';

  let {
    score,
    minimumScore
  }: {
    score: number | null;
    minimumScore: number;
  } = $props();

  const colorClass = $derived(nihssSeverityColor(score, minimumScore));
  const label = $derived(
    score === null && minimumScore === 0 ? '' : ` - ${nihssSeverityLabel(minimumScore)}`
  );
</script>

<span class="inline-block rounded-full border px-4 py-1.5 text-sm font-bold {colorClass}">
  NIHSS {nihssScoreDisplay(score, minimumScore)}{label}
</span>
