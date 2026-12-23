<script lang="ts">
  import { aq10ScoreLabel, aq10ScoreColor } from '#lib/engine/utils.js';

  let {
    score,
    minimumScore
  }: {
    score: number | null;
    minimumScore: number;
  } = $props();

  const colorClass = $derived(aq10ScoreColor(score, minimumScore));
  const label = $derived(aq10ScoreLabel(score, minimumScore));
</script>

<span class="inline-block rounded-full border px-4 py-1.5 text-sm font-bold {colorClass}">
  {label}
</span>
