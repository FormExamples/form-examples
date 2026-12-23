<script lang="ts">
  import { fmsCategoryText, riskBandColor } from '#lib/engine/utils.js';
  import type { GradingResult } from '#lib/engine/types.js';

  let {
    result
  }: {
    result: GradingResult;
  } = $props();
</script>

<span
  class="inline-block rounded-full border px-4 py-1.5 text-sm font-bold {riskBandColor(
    result.riskBand
  )}"
>
  {fmsCategoryText(result)}
</span>
