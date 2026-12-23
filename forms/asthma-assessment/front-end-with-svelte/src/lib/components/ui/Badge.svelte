<script lang="ts">
  import type { ControlLevel } from '#lib/engine/types.js';
  import { controlLevelColor, controlLevelLabel } from '#lib/engine/utils.js';

  let {
    level
  }: {
    level: ControlLevel;
  } = $props();

  const colorClass = $derived(controlLevelColor(level));
  const label = $derived(controlLevelLabel(level));
</script>

<span class="inline-block rounded-full border px-4 py-1.5 text-sm font-bold {colorClass}">
  {label}
</span>
