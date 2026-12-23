<script lang="ts">
  import { mcasCategory, mcasCategoryText, mcasScoreColor } from '#lib/engine/utils.js';

  let {
    score,
    provisional = false
  }: {
    score: number | null;
    provisional?: boolean;
  } = $props();

  const colorClass = $derived(mcasScoreColor(score));
  const label = $derived(mcasCategoryText(mcasCategory(score), provisional));
</script>

<span class="inline-block rounded-full border px-4 py-1.5 text-sm font-bold {colorClass}">
  {label}
</span>
