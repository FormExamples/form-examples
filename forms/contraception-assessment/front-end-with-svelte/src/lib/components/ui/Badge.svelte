<script lang="ts">
  import { ukmecLabel, ukmecColor } from '#lib/engine/utils.js';
  import type { UKMECCategory, UKMECStatus } from '#lib/engine/types.js';

  let {
    category,
    status = 'final'
  }: {
    category: UKMECCategory | null;
    status?: UKMECStatus;
  } = $props();

  const colorClass = $derived(ukmecColor(category));
  const label = $derived(ukmecLabel(category, status));
</script>

<span class="inline-block rounded-full border px-4 py-1.5 text-sm font-bold {colorClass}">
  {label}
</span>
