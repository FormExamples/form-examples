<script lang="ts">
  import { rebaResultLabel, rebaRiskColor } from '#lib/engine/utils.js';
  import type { RebaResult } from '#lib/engine/types.js';

  let {
    result
  }: {
    result: RebaResult;
  } = $props();

  const colorClass = $derived(rebaRiskColor(result.riskLevel));
  const label = $derived(rebaResultLabel(result));
</script>

<span class="inline-block rounded-full border px-4 py-1.5 text-sm font-bold {colorClass}">
  {label}
</span>
