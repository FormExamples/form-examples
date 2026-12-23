<script lang="ts">
  import { riskLevelLabel, riskLevelColor } from '#lib/engine/utils.js';
  import type { RiskLevel } from '#lib/engine/types.js';

  let {
    risk,
    provisional = false
  }: {
    risk: RiskLevel;
    provisional?: boolean;
  } = $props();

  const colorClass = $derived(riskLevelColor(risk));
  const label = $derived(riskLevelLabel(risk, provisional));
</script>

<span class="inline-block rounded-full border px-4 py-1.5 text-sm font-bold {colorClass}">
  {label}
</span>
